use anyhow::{anyhow, Context, Result};
use bollard::container::{
    Config, CreateContainerOptions, LogOutput, LogsOptions, StartContainerOptions,
    WaitContainerOptions,
};
use bollard::image::CreateImageOptions;
use bollard::models::HostConfig;
use bollard::secret::PortBinding;
use bollard::Docker;
// use bytes::Bytes;
use futures::prelude::sink::SinkExt;
use futures::StreamExt;
use log::error;
// use reqwest::header::{HeaderMap, HeaderValue, AUTHORIZATION};
use serde::Deserialize;
use std::collections::HashMap;
use tokio::time::{sleep, Duration};
use tokio_tungstenite::connect_async;
use url::Url;
// use std::collections::HashMap;
// use std::env;
use std::path::{PathBuf};
// use std::time::Duration;
use tokio::sync::broadcast;
use uuid::Uuid;
// use walkdir::WalkDir;
// use warp::ws::{Message, WebSocket};
use reqwest::Client;
// use warp::Filter;
// use std::collections::HashMap;

#[derive(Debug, Deserialize, Clone)]
struct Job {
    docker_image: String,
    host_workdir: String,
    container_workdir: String,
    job_id: String,
}

#[derive(Debug, Deserialize, Clone)]
struct ConfigEnv {
    // docker_image: String,
    // host_workdir: String,
    // container_workdir: String,
    api_base_url: String,
    // supabase_url: String,
    // supabase_service_key: String,
    // supabase_bucket: String,
    // optional: ws host/port
    // ws_bind: Option<String>,
    // ws_port: Option<u16>,
}

impl ConfigEnv {
    fn from_env() -> Result<Self> {
        dotenvy::dotenv()?;

        // let docker_image = env::var("DOCKER_IMAGE").context("DOCKER_IMAGE missing")?;
        // let host_workdir = env::var("HOST_WORKDIR").context("HOST_WORKDIR missing")?;
        // let container_workdir = env::var("CONTAINER_WORKDIR").unwrap_or_else(|_| "/work".into());
        let api_base_url = "http://localhost:3000".to_string();
        // let supabase_url = env::var("SUPABASE_URL").context("SUPABASE_URL missing")?;
        // let supabase_service_key =
        // env::var("SUP/ABASE_SERVICE_KEY").context("SUPABASE_SERVICE_KEY missing")?;
        // let supabase_bucket = env::var("SUPABASE_BUCKET").context("SUPABASE_BUCKET missing")?;
        // let ws_bind = env::var("WS_BIND").ok();
        // let ws_port = env::var("WS_PORT").ok().and_then(|s| s.parse().ok());
        Ok(Self {
            // docker_image,
            // host_workdir,
            // container_workdir,
            api_base_url
            // supabase_url,
            // supabase_service_key,
            // supabase_bucket,
            // ws_bind,
            // ws_port,
        })
    }
}

#[tokio::main]
async fn main() -> Result<()> {
    env_logger::init();
    let cfg = ConfigEnv::from_env()?;

    let (tx, _rx) = broadcast::channel::<String>(100);

    // Spawn the WS client
    let client_tx = tx.clone();
    tokio::spawn(async move {
        if let Err(e) =
            run_ws_client("ws://localhost:3000/jobs".into(), client_tx.subscribe()).await
        {
            eprintln!("Client error: {:?}", e);
        }
    });

    // // Example: periodically send messages to the server
    // loop {
    //     tx.send("Ping from client".into())?;
    //     tokio::time::sleep(std::time::Duration::from_secs(2)).await;
    // }

    // Broadcast channel for logs: many subscribers; keep some buffer.
    // let (tx, rx) = broadcast::channel::<String>(100);

    // // Launch WebSocket server in background
    // let ws_rx = rx.clone();
    // let ws_bind = cfg.ws_bind.clone().unwrap_or_else(|| "0.0.0.0".into());
    // // let ws_port = cfg.ws_port.unwrap_or(3030);
    // tokio::spawn(async move {
    //     if let Err(e) = run_ws_client(ws_bind, ws_rx).await {
    //         error!("WebSocket client failed: {:?}", e);
    //     }
    // });
    // info!("WebSocket server starting on ws://{}:{}", ws_bind, ws_port);

    // Run docker job and stream logs to broadcast channel
    // run_docker_job_and_upload(cfg, tx).await?;

    let client = Client::new();
    poll_for_jobs(client, cfg, tx).await?;

    Ok(())
}

async fn poll_for_jobs(
    client: Client,
    cfg: ConfigEnv,
    tx: broadcast::Sender<String>,
) -> Result<()> {
    let job_poll_url = format!("{}/jobs/next", cfg.api_base_url.trim_end_matches('/'));

    loop {
        match client.get(&job_poll_url).send().await {
            Ok(resp) => {
                if resp.status().is_success() {
                    if let Ok(Some(job)) = resp.json::<Option<Job>>().await {
                        println!("New job received: {:?}", job);
                        tx.send(format!("Starting job {}", job.job_id)).ok();

                        if let Err(e) =
                            run_docker_job_and_upload(tx.clone(), job.clone()).await
                        {
                            error!("Job {} failed: {:?}", job.job_id, e);
                            tx.send(format!("Job {} failed: {:?}", job.job_id, e))
                                .ok();
                        } else {
                            tx.send(format!("Job {} completed successfully", job.job_id))
                                .ok();
                        }
                    } else {
                        println!("No jobs available. Retrying...");
                    }
                } else {
                    error!("Job poll failed: {}", resp.status());
                }
            }
            Err(e) => {
                error!("Error polling jobs: {:?}", e);
            }
        }

        // Wait before polling again
        sleep(Duration::from_secs(5)).await;
    }
}

// async fn run_ws_server(bind: String, port: u16, tx: broadcast::Sender<String>) -> Result<()> {
//     // ws route
//     let tx_filter = warp::any().map(move || tx.clone());

//     let ws_route = warp::path("ws").and(warp::ws()).and(tx_filter).map(
//         |ws: warp::ws::Ws, tx: broadcast::Sender<String>| {
//             ws.on_upgrade(move |socket| client_connection(socket, tx))
//         },
//     );

//     let routes = ws_route.with(warp::cors().allow_any_origin());

//     warp::serve(routes)
//         .run((bind.parse::<std::net::IpAddr>()?, port))
//         .await;
//     Ok(())
// }

pub async fn run_ws_client(
    server_url: String, // e.g. "ws://localhost:3000/ws"
    mut rx: broadcast::Receiver<String>,
) -> Result<()> {
    // Connect to the WebSocket server
    let url = Url::parse(&server_url)?;
    let (ws_stream, _) = connect_async(url)
        .await
        .context("Failed to connect to WebSocket server")?;
    println!("Connected to {}", server_url);

    let (mut ws_sink, mut ws_stream) = ws_stream.split();

    // Task 1: Forward messages from broadcast receiver to the WebSocket server
    let send_task = tokio::spawn(async move {
        while let Ok(msg) = rx.recv().await {
            if let Err(e) = ws_sink
                .send(tokio_tungstenite::tungstenite::Message::Text(msg))
                .await
            {
                eprintln!("Failed to send WS message: {}", e);
                break;
            }
        }
    });

    // Task 2: Listen for messages coming *from* the server (optional)
    let recv_task = tokio::spawn(async move {
        while let Some(msg) = ws_stream.next().await {
            match msg {
                Ok(tokio_tungstenite::tungstenite::Message::Text(text)) => {
                    println!("Server: {}", text);
                }
                Ok(tokio_tungstenite::tungstenite::Message::Close(frame)) => {
                    println!("Server closed connection: {:?}", frame);
                    break;
                }
                Err(e) => {
                    eprintln!("WS receive error: {}", e);
                    break;
                }
                _ => {}
            }
        }
    });

    // Wait for either task to finish (disconnection or shutdown)
    tokio::select! {
        _ = send_task => {},
        _ = recv_task => {},
    }

    println!("🔌 Disconnected from {}", server_url);
    Ok(())
}

// async fn client_connection(ws: WebSocket, tx: broadcast::Sender<String>) {
//     let (mut ws_tx, mut _ws_rx) = ws.split();

//     // subscribe to broadcast channel
//     let mut rx = tx.subscribe();

//     // spawn a task that forwards broadcast messages to this client
//     let forward = tokio::spawn(async move {
//         loop {
//             match rx.recv().await {
//                 Ok(line) => {
//                     let msg = Message::text(line);
//                     if let Err(e) = ws_tx.send(msg).await {
//                         log::debug!("WebSocket send error: {:?}", e);
//                         break;
//                     }
//                 }
//                 Err(broadcast::error::RecvError::Closed) => break,
//                 Err(broadcast::error::RecvError::Lagged(_)) => {
//                     // If lagged, continue; could also send a notification to client
//                     continue;
//                 }
//             }
//         }
//     });

//     // optionally handle incoming messages if you want to receive control messages from client.
//     // we simply await the forward task
//     if let Err(e) = forward.await {
//         log::debug!("forward task error: {:?}", e);
//     }
// }

async fn run_docker_job_and_upload(/* cfg: ConfigEnv, */ tx: broadcast::Sender<String>, job: Job) -> Result<()> {
    let docker = Docker::connect_with_socket_defaults().context("failed to connect to docker")?;

    // Pull image
    tx.send(format!("Pulling image {}...", job.docker_image))?;
    println!("{}", format!("Pulling image {}...", job.docker_image));
    // pull_image(&docker, &cfg.docker_image, tx.clone()).await?;
    // Try to pull, but ignore errors if the image exists locally
    if let Err(e) = pull_image(&docker, &job.docker_image, tx.clone()).await {
        log::warn!("Skipping pull: {}", e);
    }

    // Ensure host_workdir exists
    let host_workdir = PathBuf::from(&job.host_workdir);
    tokio::fs::create_dir_all(&host_workdir)
        .await
        .context("creating host workdir")?;

    // Container config with bind mount
    let binds = vec![format!(
        "{}:{}:rw",
        host_workdir.display(),
        job.container_workdir
    )];

    let host_binding = PortBinding {
        host_ip: Some("0.0.0.0".to_string()), // Bind to all network interfaces
        host_port: Some("8000".to_string()),
    };

    // Create a vector containing the host binding
    let port_bindings_vec = vec![host_binding];

    // Create a HashMap for the PortBindings
    let mut port_bindings = HashMap::new();
    port_bindings.insert("8080".to_string(), Some(port_bindings_vec));

    let host_config = HostConfig {
        binds: Some(binds),
        port_bindings: Some(port_bindings),
        ..Default::default()
    };

    let container_config = Config {
        image: Some(job.docker_image.clone()),
        host_config: Some(host_config),
        // Optionally set command/args here; leaving None uses image's default CMD.
        // cmd: Some(vec!["/bin/sh", "-c", "your-command-here"]),
        exposed_ports: Some(HashMap::from([("8080".to_string(), HashMap::new())])),
        tty: Some(false),
        attach_stdout: Some(true),
        attach_stderr: Some(true),
        ..Default::default()
    };

    // Create container name with random suffix
    let container_name = format!("ephemeral-job-{}", Uuid::new_v4().to_string());

    let docker = Docker::connect_with_local_defaults().unwrap();
    let info = docker.info().await?;
    let pf = info.os_type.unwrap();
    println!("Default platform: {:?}", pf);

    tx.send(format!("Creating container {}...", container_name))?;
    let create_opts = Some(CreateContainerOptions {
        name: &container_name,

        platform: Some(&pf),
    });
    let create_response = docker
        .create_container(create_opts, container_config)
        .await
        .context("create container failed")?;
    let container_id = create_response.id;
    println!("Container Id: {}", container_id);

    tx.send(format!("Starting container {}...", container_id))?;
    docker
        .start_container::<String>(&container_id, None::<StartContainerOptions<String>>)
        .await
        .context("failed to start container")?;

    // Attach to logs and forward to websocket broadcast
    // let log_tx = tx.clone();
    // let id_for_logs = container_id.clone();
    // tokio::spawn(async move {
    //     if let Err(e) = stream_container_logs(&docker, &id_for_logs, log_tx).await {
    //         error!("Error streaming logs: {:?}", e);
    //     }
    // });

    let docker_for_logs = docker.clone();
    let id_for_logs = container_id.clone();
    let log_tx = tx.clone();

    tokio::spawn(async move {
        if let Err(e) = stream_container_logs(&docker_for_logs, &id_for_logs, log_tx).await {
            error!("Error streaming logs: {:?}", e);
        }
    });

    // Wait for container to finish
    tx.send(format!(
        "Waiting for container {} to finish...",
        container_id
    ))?;
    let wait_opts = Some(WaitContainerOptions {
        condition: "not-running",
    });
    let mut wait_stream = docker.wait_container(&container_id, wait_opts);
    if let Some(wait_result) = wait_stream.next().await {
        match wait_result {
            Ok(exit) => {
                tx.send(format!("Container {} finished: {:?}", container_id, exit))?;
                println!("Container execution finished!");
            }
            Err(e) => {
                tx.send(format!("Error waiting for container: {:?}", e))?;
            }
        }
    }

    // Remove container (ephemeral)
    tx.send(format!("Removing container {}...", container_id))?;
    if let Err(e) = docker.remove_container(&container_id, None).await {
        error!("Failed to remove container {}: {:?}", container_id, e);
    } else {
        tx.send(format!("Container {} removed.", container_id))?;
    }

    // Upload produced files from host_workdir to Supabase
    tx.send(format!(
        "Uploading files from {} to server...",
        host_workdir.display(),
        // cfg.supabase_bucket
    ))?;
    // upload_directory_to_supabase(
    //     &cfg.supabase_url,
    //     &cfg.supabase_service_key,
    //     &cfg.supabase_bucket,
    //     &host_workdir,
    //     tx.clone(),
    // )
    // .await?;

    tx.send("All done.".to_string())?;
    Ok(())
}

async fn pull_image(docker: &Docker, image: &str, tx: broadcast::Sender<String>) -> Result<()> {
    // handle image:tag or image@digest -- bollard CreateImageOptions expects "fromImage".
    // let docker = Docker::connect_with_local_defaults().unwrap();
    let info = docker.info().await?;
    let pf = info.os_type.unwrap();

    let create_opts = CreateImageOptions {
        from_image: image,
        platform: &pf,
        ..Default::default()
    };

    let mut stream = docker.create_image(Some(create_opts), None, None);
    while let Some(p) = stream.next().await {
        match p {
            Ok(status) => {
                // status is serde_json::Value-like; serialize small message.
                let summary = serde_json::to_string(&status).unwrap_or_else(|_| "<status>".into());
                let _ = tx.send(format!("pull: {}", summary));
            }
            Err(e) => {
                error!("Error pulling image: {:?}", e);
                return Err(anyhow!("Error pulling image: {:?}", e));
            }
        }
    }
    Ok(())
}

pub async fn stream_container_logs(
    docker: &Docker,
    container_id: &str,
    tx: broadcast::Sender<String>,
) -> Result<()> {
    println!("Attaching to logs for container: {}", container_id);

    let mut logs_stream = docker.logs(
        container_id,
        Some(LogsOptions::<String> {
            follow: true,
            stdout: true,
            stderr: true,
            tail: "all".into(),
            ..Default::default()
        }),
    );

    while let Some(log_result) = logs_stream.next().await {
        match log_result {
            Ok(log_chunk) => {
                let line = match log_chunk {
                    LogOutput::StdOut { message }
                    | LogOutput::StdErr { message }
                    | LogOutput::StdIn { message }
                    | LogOutput::Console { message } => {
                        String::from_utf8_lossy(&message).to_string()
                    } // _ => continue,
                };

                println!("LOG: {}", line.trim());
                let _ = tx.send(line);
            }
            Err(e) => {
                eprintln!("Error reading logs: {:?}", e);
                break;
            }
        }
    }

    println!("Log stream ended for container {}", container_id);
    Ok(())
}

// async fn upload_directory_to_supabase(
//     supabase_url: &str,
//     supabase_service_key: &str,
//     bucket: &str,
//     dir: &Path,
//     tx: broadcast::Sender<String>,
// ) -> Result<()> {
//     let client = reqwest::Client::new();

//     // Build headers with service role key
//     let mut headers = HeaderMap::new();
//     let mut hv = HeaderValue::from_str(&format!("Bearer {}", supabase_service_key))?;
//     hv.set_sensitive(true);
//     headers.insert(AUTHORIZATION, hv);

//     // Walk directory
//     for entry in WalkDir::new(dir).into_iter().filter_map(|e| e.ok()) {
//         let path = entry.path();
//         if path.is_file() {
//             // relative object path within bucket: preserve directory structure under dir
//             let rel = path.strip_prefix(dir)?.to_string_lossy().replace('\\', "/"); // object path
//             let object_path = rel;
//             let url = format!(
//                 "{}/storage/v1/object/{}/{}",
//                 supabase_url.trim_end_matches('/'),
//                 bucket,
//                 object_path
//             );

//             tx.send(format!("Uploading {} -> {}", path.display(), object_path))?;

//             // read file
//             let data = tokio::fs::read(path)
//                 .await
//                 .context("reading file for upload")?;

//             // SUPABASE storage expects `PUT` to that path with Authorization header for service role (or anon public if allowed)
//             let resp = client
//                 .put(&url)
//                 .headers(headers.clone())
//                 .body(data)
//                 .send()
//                 .await
//                 .context(format!("upload request for {}", object_path))?;

//             if !resp.status().is_success() {
//                 let status = resp.status();
//                 let body = resp.text().await.ok().unwrap_or_default();
//                 tx.send(format!(
//                     "Failed uploading {}: {} - {}",
//                     object_path, status, body
//                 ))?;
//             } else {
//                 tx.send(format!("Uploaded {}", object_path))?;
//             }
//         }
//     }

//     Ok(())
// }
