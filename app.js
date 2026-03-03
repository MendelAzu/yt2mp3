//Welcome to the back end twin
//required packages (basically the libraries)
const express = require("express");
const fetch = require("node-fetch");
require("dotenv").config();

//create express server
const app = express();

//set template engine
app.set("view engine", "ejs")
app.use(express.static("public"));

//server port number
const PORT = process.env.PORT || 3000;
//please note that this means that the server will either run on process.env or on port 3000

//needed to parse html data for POST request
app.use(express.urlencoded({
    extended: true
}))
app.use(express.json());

//sends the user our index.ejs file
app.get("/", (req, res) => {
    res.render("index")
})

app.get("/convert-mp3", async (req, res) => {
    const videoId = req.query.videoID;

    if (!videoId) {
        return res.status(400).json({ error: "Missing video ID" });
    }

    const url = `https://youtube-mp36.p.rapidapi.com/dl?id=${videoId}`;

    const options = {
        method: "GET",
        headers: {
            "X-RapidAPI-Key": process.env.API_KEY,
            "X-RapidAPI-Host": "youtube-mp36.p.rapidapi.com"
        }
    };

    try {
        const fetchResponse = await fetch(url, options);
        const data = await fetchResponse.json();
        res.json(data);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: "Server error" });
    }
});

app.post("/convert-mp3", async (req, res) => {
    let videoId = req.body.videoID;
    console.log("RAW INPUT:", videoId);

    videoId = videoId.trim();
    console.log("TRIMMED:", videoId, "LENGTH:", videoId.length);

    if (!/^[A-Za-z0-9_-]{11}$/.test(videoId)) {
        return res.render("index", { 
            success: false, 
            message: "Invalid ID. Please enter a valid 11‑character YouTube video ID." 
        });
    }

    const fetchAPI = await fetch(`https://youtube-mp36.p.rapidapi.com/dl?id=${videoId}`, {
        method: "GET",
        headers: {
            "X-RapidAPI-Key": process.env.API_KEY,
            "X-RapidAPI-Host": "youtube-mp36.p.rapidapi.com"
        }
    });

    const fetchResponse = await fetchAPI.json();
    console.log("API RESPONSE:", fetchResponse);

    if (fetchResponse.status === "ok") {
        return res.render("index", {
            success: true,
            song_title: fetchResponse.title,
            song_link: fetchResponse.link
        });
    } else {
        return res.render("index", {
            success: false,
            message: fetchResponse.msg
        });
    }
});

//start server
app.listen(PORT, () => {
    console.log(`Server started on port ${PORT}`);
})