import mongoose from "mongoose";
import { createApp } from "./app.js";
import Fabric from "./models/Fabric.js";

const port = process.env.PORT || 4000;
const mongoUri = process.env.MONGO_URI;
const clientUrl = process.env.CLIENT_URL;

if (!mongoUri || !clientUrl || clientUrl === "*") {
    console.error("Set MONGO_URI and a specific CLIENT_URL before starting the server.");
    process.exit(1);
}

const app = createApp(Fabric, { clientUrl });

mongoose.connect(mongoUri)
    .then(() => {
        app.listen(port, () => console.log("Fabric server started"));
    })
    .catch(() => {
        console.error("Could not start the server");
        process.exit(1);
    });
