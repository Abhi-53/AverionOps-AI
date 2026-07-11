import mongoose from "mongoose";

const uri = "mongodb+srv://abhivictus466_ewmp:Anujkumar%402005@ewmpcluster.to82aii.mongodb.net/EWMPlatform?retryWrites=true&w=majority&appName=EWMPCluster";

async function test() {
    try {
        await mongoose.connect(uri);
        console.log("✅ Connected to MongoDB Atlas");
        console.log("Database:", mongoose.connection.name);
        process.exit(0);
    } catch (err) {
        console.error("❌ Connection failed:");
        console.error(err);
        process.exit(1);
    }
}

test();