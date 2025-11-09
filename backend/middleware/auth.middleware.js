import jwt from "jsonwebtoken";

export async function authenticate(req, res, next) {
  const auth = req.headers["authorization"] || req.headers["Authorization"];
  // if (!auth || !auth.startsWith("Bearer "))
  //   return res
  //     .status(401)
  //     .json({ message: "Missing or invalid Authorization header" });

  // const token = auth.split(" ")[1];

  try {
    // const payload = jwt.verify(token, process.env.JWT_SECRET);
    req.userId = "Test";// payload.userId;
    req.userEmail = "test";//payload.email;
    next();
  } catch (err) {
    return res.status(401).json({ message: "Invalid or expired token" });
  }
}
