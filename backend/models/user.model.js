import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    fullname: { type: String, required: true },
    email: { type: String, required: true, unique: true, index: true },
    passwordHash: { type: String, required: true },
    credits: { type: Number, default: 0 },
    refreshTokens: { type: [String], default: [] },
  },
  { timestamps: true }
);

// Virtual id alias
userSchema.virtual("id").get(function () {
  return this._id.toString();
});

const UserModel = mongoose.models.User || mongoose.model("User", userSchema);

export async function findByEmail(email) {
  if (!email) return null;
  return UserModel.findOne({ email: new RegExp(`^${email}$`, "i") }).exec();
}

export async function findById(id) {
  if (!id) return null;
  return UserModel.findById(id).exec();
}

export async function createUser({
  fullname,
  email,
  passwordHash,
  credits = 0,
}) {
  const user = new UserModel({ fullname, email, passwordHash, credits });
  await user.save();
  return sanitize(user.toObject());
}

export async function addRefreshToken(userId, token) {
  await UserModel.findByIdAndUpdate(userId, {
    $push: { refreshTokens: token },
  }).exec();
  return true;
}

export async function removeRefreshToken(userId, token) {
  await UserModel.findByIdAndUpdate(userId, {
    $pull: { refreshTokens: token },
  }).exec();
  return true;
}

export async function replaceRefreshToken(userId, oldToken, newToken) {
  await UserModel.findByIdAndUpdate(userId, {
    $pull: { refreshTokens: oldToken },
  }).exec();
  await UserModel.findByIdAndUpdate(userId, {
    $push: { refreshTokens: newToken },
  }).exec();
  return true;
}

export function sanitize(user) {
  if (!user) return null;
  const obj = user.toObject ? user.toObject() : { ...user };
  const { passwordHash, refreshTokens, __v, _id, ...rest } = obj;
  return { id: obj._id?.toString?.() || obj.id, ...rest };
}

export async function isRefreshTokenValid(userId, token) {
  const u = await UserModel.findById(userId).select("refreshTokens").exec();
  if (!u) return false;
  return (u.refreshTokens || []).includes(token);
}

export default UserModel;
