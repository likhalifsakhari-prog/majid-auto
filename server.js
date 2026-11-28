const express = require("express");
const session = require("express-session");
const multer = require("multer");
const path = require("path");
const fs = require("fs");
const Database = require("better-sqlite3");
const app = express();
const db = new Database("majid-auto.db");
db.exec(`CREATE TABLE IF NOT EXISTS listings (
 id INTEGER PRIMARY KEY AUTOINCREMENT, title TEXT NOT NULL, price REAL NOT NULL,
 currency TEXT NOT NULL DEFAULT 'DJF', city TEXT DEFAULT '', phone TEXT DEFAULT '',
 description TEXT DEFAULT '', image TEXT DEFAULT '', created_at TEXT DEFAULT CURRENT_TIMESTAMP
)`);
fs.mkdirSync("uploads", {recursive:true});
app.use(express.urlencoded({extended:true}));
app.use(express.json());
app.use(session({secret:process.env.SESSION_SECRET || "change-this-secret",resave:false,saveUninitialized:false}));
app.use("/uploads", express.static("uploads"));
app.use(express.static("public"));
const upload = multer({dest:"uploads/"});
app.get("/api/listings",(req,res)=>res.json(db.prepare("SELECT * FROM listings ORDER BY id DESC").all()));
app.post("/api/listings",upload.single("image"),(req,res)=>{
 const {title,price,currency,city,phone,description}=req.body;
 if(!title || !price) return res.status(400).json({error:"Title and price are required"});
 const image=req.file ? "/uploads/"+req.file.filename : "";
 const info=db.prepare("INSERT INTO listings(title,price,currency,city,phone,description,image) VALUES(?,?,?,?,?,?,?)")
 .run(title,Number(price),currency||"DJF",city||"",phone||"",description||"",image);
 res.json({ok:true,id:info.lastInsertRowid});
});
app.get("/health",(req,res)=>res.send("MAJID AUTO is running"));
const port=process.env.PORT||3000;
app.listen(port,()=>console.log("MAJID AUTO running on "+port));