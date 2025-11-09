import mongoose from "mongoose";

const workerSchema = new mongoose.Schema({
  worker_id: {
    type: String,
    required: true,
  },
  capabilities: {
    cpu_cores: {
      type: Number,
      required: true,
    },
    ram_gb: {
      type: Number,
      required: true,
    },
    gpu: {
      type: Boolean,
      default: false,
    },
    cuda_version: {
      type: String,
      required: false,
    },
  },
  version: {
    type: String,
  },
});

const Worker = mongoose.model("Workers", workerSchema);

export default Worker;
