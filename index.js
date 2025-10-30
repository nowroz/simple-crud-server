import express from "express";
import cors from "cors";
import { MongoClient, ObjectId, ServerApiVersion } from "mongodb";

const app = express();

const port = process.env.PORT || 3000;

// middleware
app.use(cors());
app.use(express.json());

const uri = "";

// Create a MongoClient with a MongoClientOptions object to set the Stable API version
const client = new MongoClient(uri, {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  },
});

app.get("/", (req, res) => {
  console.log(`Client req |  Method: GET | Path: "/"`);

  res.send("'simple-crud-server' server is running...");
});

async function run() {
  try {
    // Connect the client to the server	(optional starting in v4.7)
    await client.connect();

    // Send a ping to confirm a successful connection
    await client.db("admin").command({ ping: 1 });

    console.log(
      "Pinged your deployment. You successfully connected to MongoDB!",
    );

    // create database
    const simpleUserDB = client.db("simpleUserDB");

    // create users collection
    const usersCollection = simpleUserDB.collection("usersCollection");

    // database related api(s)
    app.get("/users", async (req, res) => {
      const cursor = usersCollection.find();
      const result = await cursor.toArray();

      res.send(result);
    });

    app.post("/users", async (req, res) => {
      console.log(`Client req |  Method: POST | Path: "/users"`);

      const userInfo = req.body;

      console.log(userInfo);

      const result = await usersCollection.insertOne(userInfo);

      res.send(result);
    });

    app.get("/users/:id", async (req, res) => {
      const { id } = req.params;

      const query = { _id: new ObjectId(id) };

      const result = await usersCollection.findOne(query);

      res.send(result);
    });

    app.patch("/users/:id", async (req, res) => {
      const id = req.params;
      const updatedUser = req.body;

      const query = { _id: new ObjectId(id) };

      const update = {
        $set: {
          ...updatedUser,
        },
      };

      const options = {};

      const result = await usersCollection.updateOne(query, update, options);

      res.send(result);
    });

    app.delete("/users/:id", async (req, res) => {
      const { id } = req.params;

      const query = { _id: new ObjectId(id) };

      const result = await usersCollection.deleteOne(query);

      res.send(result);
    });
  } finally {
    // Ensures that the client will close when you finish/error
    // TODO: Close the client
    // await client.close();
  }
}

run().catch(console.dir);

app.listen(port, () => {
  console.log("Listening at port:", port);
});
