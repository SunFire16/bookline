import multer from "multer";

const storage = multer.diskStorage({
  destination: "uploads/services/",
  filename: (req, file, cb) => {
    const unique = Date.now() + "-" + Math.round(Math.random() * 1e9)
    cb(null, unique + "-" + file.originalname)
  }
})

export const upload = multer({ storage })
