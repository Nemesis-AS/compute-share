import React, { useState, useEffect } from "react";
import {
  Cpu,
  Zap,
  Shield,
  Code,
  TrendingUp,
  Github,
  MessageSquare,
  FileText,
  ChevronRight,
  Boxes,
  Clock,
  DollarSign,
} from "lucide-react";
import { Link } from "react-router-dom";

export default function Landing() {
  const [scrollY, setScrollY] = useState(0);

  useEffect(() => {
    const handleScroll = () => setScrollY(window.scrollY);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <div className="bg-black text-white min-h-screen overflow-x-hidden">
      {/* Navigation */}
      <nav className="fixed top-0 w-full z-50 bg-black/80 backdrop-blur-lg border-b border-purple-900/20">
        <div className="max-w-7xl mx-auto px-6 py-4 flex justify-between items-center">
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 bg-gradient-to-br from-purple-500 to-blue-500 rounded-lg flex items-center justify-center">
              <Cpu className="w-5 h-5" />
            </div>
            <span className="text-xl font-bold bg-gradient-to-r from-purple-400 to-blue-400 bg-clip-text text-transparent">
              Solana Compute
            </span>
          </div>
          <div className="hidden md:flex space-x-8">
            <a
              href="#features"
              className="text-gray-300 hover:text-purple-400 transition"
            >
              Features
            </a>
            <a
              href="#how"
              className="text-gray-300 hover:text-purple-400 transition"
            >
              How it Works
            </a>
            <a
              href="#api"
              className="text-gray-300 hover:text-purple-400 transition"
            >
              API
            </a>
            <a
              href="#community"
              className="text-gray-300 hover:text-purple-400 transition"
            >
              Community
            </a>
          </div>
          {/* <button className="bg-gradient-to-r from-purple-600 to-blue-600 px-6 py-2 rounded-lg hover:shadow-lg hover:shadow-purple-500/50 transition">
            Launch App
          </button> */}
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative min-h-screen flex items-center justify-center overflow-hidden pt-20">
        {/* Animated Background */}
        <div className="absolute inset-0">
          <div className="absolute top-20 left-10 w-72 h-72 bg-purple-600/20 rounded-full blur-3xl animate-pulse"></div>
          <div
            className="absolute bottom-20 right-10 w-96 h-96 bg-blue-600/20 rounded-full blur-3xl animate-pulse"
            style={{ animationDelay: "1s" }}
          ></div>
          <div
            className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-green-600/10 rounded-full blur-3xl animate-pulse"
            style={{ animationDelay: "2s" }}
          ></div>
        </div>

        {/* Grid Pattern */}
        <div className="absolute inset-0 bg-[linear-gradient(rgba(147,51,234,0.05)_1px,transparent_1px),linear-gradient(90deg,rgba(147,51,234,0.05)_1px,transparent_1px)] bg-[size:100px_100px]"></div>

        <div className="relative z-10 max-w-7xl mx-auto px-6 text-center">
          <div className="inline-block mb-4 px-4 py-2 bg-purple-900/30 rounded-full border border-purple-500/30">
            <span className="text-purple-300 text-sm">
              Powered by Solana Blockchain
            </span>
          </div>

          <h1 className="text-6xl md:text-8xl font-bold mb-6 leading-tight">
            <span className="bg-gradient-to-r from-purple-400 via-blue-400 to-green-400 bg-clip-text text-transparent animate-pulse">
              Rent Compute.
            </span>
            <br />
            <span className="bg-gradient-to-r from-blue-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
              Earn Tokens.
            </span>
            <br />
            <span className="bg-gradient-to-r from-green-400 via-blue-400 to-purple-400 bg-clip-text text-transparent">
              Build on Solana.
            </span>
          </h1>

          <p className="text-xl md:text-2xl text-gray-400 mb-12 max-w-3xl mx-auto">
            A decentralized compute marketplace for developers and validators.
            Execute jobs in ephemeral Docker containers with on-chain
            settlement.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link to="/jobs" className="group bg-gradient-to-r from-purple-600 to-blue-600 px-8 py-4 rounded-lg text-lg font-semibold hover:shadow-2xl hover:shadow-purple-500/50 transition transform hover:scale-105 flex items-center justify-center">
              Start Building
              <ChevronRight className="ml-2 group-hover:translate-x-1 transition" />
            </Link>
            <Link to="/jobs" className="px-8 py-4 rounded-lg text-lg font-semibold border-2 border-purple-500/50 hover:bg-purple-500/10 transition transform hover:scale-105">
              Explore Jobs
            </Link>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 mt-20 max-w-4xl mx-auto">
            {[
              { label: "Active Workers", value: "1,247" },
              { label: "Jobs Executed", value: "45.2K" },
              { label: "Total CU Traded", value: "12.8M" },
              { label: "Avg Response Time", value: "2.3s" },
            ].map((stat, i) => (
              <div
                key={i}
                className="bg-gradient-to-b from-purple-900/20 to-transparent p-6 rounded-lg border border-purple-500/20"
              >
                <div className="text-3xl font-bold bg-gradient-to-r from-purple-400 to-blue-400 bg-clip-text text-transparent">
                  {stat.value}
                </div>
                <div className="text-gray-400 text-sm mt-2">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="how" className="py-32 relative">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-20">
            <h2 className="text-5xl font-bold mb-4 bg-gradient-to-r from-purple-400 to-blue-400 bg-clip-text text-transparent">
              How It Works
            </h2>
            <p className="text-gray-400 text-xl">
              Three simple steps to decentralized computing
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                icon: <Code className="w-12 h-12" />,
                title: "Submit Compute Jobs",
                description:
                  "Developers submit compute tasks with bid prices. Jobs are matched to available workers through our on-chain bidding system.",
                color: "from-purple-500 to-pink-500",
              },
              {
                icon: <Boxes className="w-12 h-12" />,
                title: "Execute in Docker",
                description:
                  "Workers spin up ephemeral Docker containers to securely process your workload in isolated, sandboxed environments.",
                color: "from-blue-500 to-cyan-500",
              },
              {
                icon: <Zap className="w-12 h-12" />,
                title: "On-Chain Settlement",
                description:
                  "Results are verified and rewards are distributed on Solana. Workers earn tokens, developers get fast compute.",
                color: "from-green-500 to-emerald-500",
              },
            ].map((step, i) => (
              <div
                key={i}
                className="group relative bg-gradient-to-b from-gray-900 to-black p-8 rounded-2xl border border-purple-500/20 hover:border-purple-500/50 transition hover:transform hover:-translate-y-2"
              >
                <div
                  className={`inline-block p-4 rounded-xl bg-gradient-to-br ${step.color} mb-6 group-hover:scale-110 transition`}
                >
                  {step.icon}
                </div>
                <div className="text-2xl font-semibold mb-3">{step.title}</div>
                <p className="text-gray-400">{step.description}</p>
                <div className="absolute top-4 right-4 text-6xl font-bold text-gray-800">
                  {i + 1}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Key Features */}
      <section
        id="features"
        className="py-32 bg-gradient-to-b from-purple-900/10 to-black relative"
      >
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-20">
            <h2 className="text-5xl font-bold mb-4 bg-gradient-to-r from-blue-400 to-green-400 bg-clip-text text-transparent">
              Built for Developers
            </h2>
            <p className="text-gray-400 text-xl">
              Transparent, secure, and efficient compute
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-8">
            {[
              {
                icon: <DollarSign className="w-8 h-8" />,
                title: "On-Chain Bidding",
                description:
                  "Transparent pricing mechanism. Developers bid for compute, workers compete on price and reputation.",
              },
              {
                icon: <Shield className="w-8 h-8" />,
                title: "Verified Workers",
                description:
                  "Reputation system ensures quality. Workers are rated and staked, providing trust and accountability.",
              },
              {
                icon: <Boxes className="w-8 h-8" />,
                title: "Sandboxed Execution",
                description:
                  "Ephemeral Docker containers provide isolated, secure environments for every compute job.",
              },
              {
                icon: <TrendingUp className="w-8 h-8" />,
                title: "Fair Economics",
                description:
                  "Market-driven pricing ensures fair rates. Trade compute units as tokenized assets on secondary markets.",
              },
            ].map((feature, i) => (
              <div
                key={i}
                className="group bg-black/50 p-8 rounded-2xl border border-blue-500/20 hover:border-blue-500/50 transition backdrop-blur-sm hover:bg-gradient-to-br hover:from-blue-900/20 hover:to-purple-900/20"
              >
                <div className="flex items-start space-x-4">
                  <div className="p-3 bg-gradient-to-br from-blue-500 to-purple-500 rounded-lg group-hover:scale-110 transition">
                    {feature.icon}
                  </div>
                  <div>
                    <h3 className="text-2xl font-semibold mb-2">
                      {feature.title}
                    </h3>
                    <p className="text-gray-400">{feature.description}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Developer API */}
      <section id="api" className="py-32 relative">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="text-5xl font-bold mb-6 bg-gradient-to-r from-green-400 to-blue-400 bg-clip-text text-transparent">
                Developer-First APIs
              </h2>
              <p className="text-gray-400 text-xl mb-8">
                Simple REST and WebSocket APIs to submit jobs, monitor
                execution, and retrieve results in real-time.
              </p>
              <div className="space-y-4">
                {[
                  {
                    label: "REST Endpoints",
                    desc: "Submit jobs, query status, fetch results",
                  },
                  {
                    label: "WebSocket Streams",
                    desc: "Real-time execution updates and logs",
                  },
                  {
                    label: "SDK Support",
                    desc: "Python, JavaScript, Rust libraries",
                  },
                ].map((item, i) => (
                  <div key={i} className="flex items-start space-x-3">
                    <ChevronRight className="w-6 h-6 text-green-400 flex-shrink-0 mt-1" />
                    <div>
                      <div className="font-semibold text-lg">{item.label}</div>
                      <div className="text-gray-400">{item.desc}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-gray-900 rounded-2xl p-6 border border-green-500/20 shadow-2xl shadow-green-500/10">
              <div className="flex items-center space-x-2 mb-4">
                <div className="w-3 h-3 rounded-full bg-red-500"></div>
                <div className="w-3 h-3 rounded-full bg-yellow-500"></div>
                <div className="w-3 h-3 rounded-full bg-green-500"></div>
                <span className="ml-auto text-gray-500 text-sm">
                  submit_job.js
                </span>
              </div>
              <pre className="text-sm text-green-400 overflow-x-auto">
                {`const response = await fetch(
  'https://api.solanacompute.io/v1/jobs',
  {
    method: 'POST',
    headers: {
      'Authorization': 'Bearer YOUR_API_KEY',
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      image: 'python:3.11-slim',
      command: 'python compute.py',
      maxBid: 100, // CU tokens
      resources: {
        cpu: 2,
        memory: '4GB',
        timeout: 300
      }
    })
  }
);

const job = await response.json();
console.log('Job ID:', job.id);`}
              </pre>
            </div>
          </div>
        </div>
      </section>

      {/* Token Model */}
      <section className="py-32 bg-gradient-to-b from-blue-900/10 to-black relative">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-20">
            <h2 className="text-5xl font-bold mb-4 bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
              Tokenized Compute Units
            </h2>
            <p className="text-gray-400 text-xl">
              Trade compute power as fungible assets
            </p>
          </div>

          <div className="bg-gradient-to-br from-purple-900/30 to-blue-900/30 rounded-3xl p-12 border border-purple-500/20">
            <div className="grid md:grid-cols-3 gap-8 mb-12">
              {[
                {
                  label: "Buy CU Tokens",
                  icon: <DollarSign className="w-6 h-6" />,
                  desc: "Purchase compute credits at market rates",
                },
                {
                  label: "Use for Jobs",
                  icon: <Cpu className="w-6 h-6" />,
                  desc: "Spend CU on compute workloads",
                },
                {
                  label: "Trade on DEX",
                  icon: <TrendingUp className="w-6 h-6" />,
                  desc: "Sell unused CU on Solana DEXs",
                },
              ].map((item, i) => (
                <div key={i} className="text-center">
                  <div className="inline-block p-4 bg-gradient-to-br from-purple-500 to-blue-500 rounded-xl mb-4">
                    {item.icon}
                  </div>
                  <h3 className="text-xl font-semibold mb-2">{item.label}</h3>
                  <p className="text-gray-400">{item.desc}</p>
                </div>
              ))}
            </div>
            <div className="text-center">
              <div className="inline-block px-8 py-3 bg-gradient-to-r from-purple-600 to-blue-600 rounded-full text-2xl font-bold">
                1 CU = 1 Second of Compute Time
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Community CTA */}
      <section id="community" className="py-32 relative">
        <div className="max-w-5xl mx-auto px-6 text-center">
          <h2 className="text-5xl font-bold mb-6 bg-gradient-to-r from-green-400 via-blue-400 to-purple-400 bg-clip-text text-transparent">
            Join the Revolution
          </h2>
          <p className="text-gray-400 text-xl mb-12">
            Be part of the decentralized compute movement. Connect with
            developers, deploy workers, and shape the future.
          </p>

          <div className="grid md:grid-cols-3 gap-6 mb-12">
            {[
              {
                icon: <MessageSquare className="w-8 h-8" />,
                label: "Join Discord",
                desc: "Connect with 10K+ developers",
                link: "#",
              },
              {
                icon: <Github className="w-8 h-8" />,
                label: "View on GitHub",
                desc: "Contribute to the protocol",
                link: "#",
              },
              {
                icon: <FileText className="w-8 h-8" />,
                label: "Read Docs",
                desc: "Technical documentation",
                link: "#",
              },
            ].map((item, i) => (
              <a
                key={i}
                href={item.link}
                className="group bg-gradient-to-b from-gray-900 to-black p-8 rounded-2xl border border-gray-700 hover:border-purple-500 transition hover:transform hover:-translate-y-2"
              >
                <div className="inline-block p-4 bg-gradient-to-br from-green-500 to-blue-500 rounded-xl mb-4 group-hover:scale-110 transition">
                  {item.icon}
                </div>
                <h3 className="text-xl font-semibold mb-2">{item.label}</h3>
                <p className="text-gray-400 text-sm">{item.desc}</p>
              </a>
            ))}
          </div>

          <div className="bg-gradient-to-r from-purple-600 to-blue-600 rounded-2xl p-8">
            <h3 className="text-3xl font-bold mb-4">Deploy a Worker Node</h3>
            <p className="text-lg mb-6 text-purple-100">
              Earn passive income by providing compute power to the network
            </p>
            <button className="bg-white text-purple-600 px-8 py-4 rounded-lg font-semibold hover:bg-gray-100 transition transform hover:scale-105">
              Get Started as a Worker
            </button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-gray-800 py-12 bg-black">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid md:grid-cols-4 gap-8 mb-8">
            <div>
              <div className="flex items-center space-x-2 mb-4">
                <div className="w-8 h-8 bg-gradient-to-br from-purple-500 to-blue-500 rounded-lg flex items-center justify-center">
                  <Cpu className="w-5 h-5" />
                </div>
                <span className="text-xl font-bold">Solana Compute</span>
              </div>
              <p className="text-gray-400 text-sm">
                Compute belongs to everyone.
              </p>
            </div>

            <div>
              <h4 className="font-semibold mb-4">Product</h4>
              <ul className="space-y-2 text-gray-400 text-sm">
                <li>
                  <a href="#" className="hover:text-purple-400 transition">
                    Features
                  </a>
                </li>
                <li>
                  <a href="#" className="hover:text-purple-400 transition">
                    Pricing
                  </a>
                </li>
                <li>
                  <a href="#" className="hover:text-purple-400 transition">
                    Use Cases
                  </a>
                </li>
                <li>
                  <a href="#" className="hover:text-purple-400 transition">
                    Roadmap
                  </a>
                </li>
              </ul>
            </div>

            <div>
              <h4 className="font-semibold mb-4">Developers</h4>
              <ul className="space-y-2 text-gray-400 text-sm">
                <li>
                  <a href="#" className="hover:text-purple-400 transition">
                    Documentation
                  </a>
                </li>
                <li>
                  <a href="#" className="hover:text-purple-400 transition">
                    API Reference
                  </a>
                </li>
                <li>
                  <a href="#" className="hover:text-purple-400 transition">
                    GitHub
                  </a>
                </li>
                <li>
                  <a href="#" className="hover:text-purple-400 transition">
                    Status
                  </a>
                </li>
              </ul>
            </div>

            <div>
              <h4 className="font-semibold mb-4">Company</h4>
              <ul className="space-y-2 text-gray-400 text-sm">
                <li>
                  <a href="#" className="hover:text-purple-400 transition">
                    About
                  </a>
                </li>
                <li>
                  <a href="#" className="hover:text-purple-400 transition">
                    Blog
                  </a>
                </li>
                <li>
                  <a href="#" className="hover:text-purple-400 transition">
                    Privacy
                  </a>
                </li>
                <li>
                  <a href="#" className="hover:text-purple-400 transition">
                    Terms
                  </a>
                </li>
              </ul>
            </div>
          </div>

          <div className="border-t border-gray-800 pt-8 flex flex-col md:flex-row justify-between items-center text-gray-400 text-sm">
            <p>© 2024 Solana Compute Market. All rights reserved.</p>
            <div className="flex space-x-6 mt-4 md:mt-0">
              <a href="#" className="hover:text-purple-400 transition">
                Twitter
              </a>
              <a href="#" className="hover:text-purple-400 transition">
                Discord
              </a>
              <a href="#" className="hover:text-purple-400 transition">
                GitHub
              </a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
