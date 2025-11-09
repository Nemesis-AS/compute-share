import mongoose from "mongoose";

const { Schema } = mongoose;

const logSchema = new Schema(
  {
    ts: { type: Date, default: () => new Date() },
    message: { type: String },
  },
  { _id: false }
);

const jobSchema = new Schema(
  {
    // user_id: {
    //   type: Schema.Types.ObjectId,
    //   required: false,
    //   // index: true,
    // },
    docker_image: {
      type: String,
      required: true,
    },
    host_workdir: {
      type: String,
      default: "./tmp",
    },
    container_workdir: {
      type: String,
      default: "/work",
    },
    job_id: {
      type: String,
      default: () => new mongoose.Types.ObjectId().toString(),
      index: true,
      unique: true,
    },
    status: {
      type: String,
      enum: ["queued", "running", "completed", "failed"],
      default: "queued",
      index: true,
    },
    logs: { type: [logSchema], default: [] },
    result_url: { type: String, default: "" },
  },
  { timestamps: { createdAt: "created_at", updatedAt: "updated_at" } }
);

jobSchema.virtual("id").get(function () {
  return this._id.toString();
});

const JobModel = mongoose.models.Job || mongoose.model("Job", jobSchema);

export default JobModel;

export async function createJob({
  // user_id,
  docker_image,
  host_workdir,
  container_workdir
}) {
  const j = new JobModel({ docker_image, host_workdir, container_workdir });
  await j.save();
  console.log(j);
  return j.toObject();
}

export async function findById(id) {
  return JobModel.findById(id).exec();
}

export async function findByUser(userId, limit = 100) {
  return JobModel.find({ user_id: userId })
    .sort({ created_at: -1 })
    .limit(limit)
    .exec();
}

export async function appendLog(jobId, message) {
  const log = { ts: new Date(), message };
  await JobModel.findByIdAndUpdate(jobId, {
    $push: { logs: log },
    $set: { updated_at: new Date() },
  }).exec();
  return log;
}

export async function updateStatus(jobId, status, extra = {}) {
  const update = { status, updated_at: new Date(), ...extra };
  await JobModel.findByIdAndUpdate(jobId, update).exec();
}

export async function getFirst() {
  const jb = await JobModel.findOne({});
  // console.log(jb);
  await JobModel.findByIdAndDelete(jb._id);
  return jb;
}

export async function getAll() {
  const jbs = await JobModel.find();
  return jbs;
}