const express = require("express");
const dotenv = require("dotenv");
const cors = require("cors");

dotenv.config();

const app = express();
const port = process.env.PORT;

app.use(cors());
app.use(express.json());

const { MongoClient, ServerApiVersion, ObjectId } = require("mongodb");
const uri = process.env.MONGODB_URI;
const client = new MongoClient(uri, {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  },
});

const run = async () => {
  try {
    // TODO:when backend is deployment this line going to commet
    await client.connect();
    // TODO:when backend is deployment this line going to commet
    await client.db("admin").command({ ping: 1 });
    console.log("Pinged your deployment!!!!");

    const db = client.db("ph_assinment_10");
    const usersColl = db.collection("user");
    const ticketsColl = db.collection("tickets");


    // get users
    app.get('/users', async(req, res) => {
      const data = await usersColl.find().toArray();
      res.send(data);
    })
    // get users by id
    app.get('/users/:id', async(req, res) => {
      const {id} = req.params;
      const query = {
        _id: new ObjectId(id)
      }
      const data = await usersColl.findOne(query);
      res.send(data);
    })
    // user approve
    app.patch("/users/:id", async (req, res) => {
      const {id} = req.params;
      const {status} = req.body;
      const quiry = await usersColl.findOne({
        _id: new ObjectId(id)
      })
      const moire = {
        $set:{
          status: status,
          approvedAt: new Date(),
        }
      };
      const data = await usersColl.updateOne(quiry, moire);
      res.send(data)
    });
    // user delete
    app.delete("/users/:id", async (req, res) => {
      const {id} = req.params;
      const data = await usersColl.deleteOne({
        _id: new ObjectId(id)
      });
      res.send(data)
    });


    // approve tickets
    app.patch('/tickets/:id', async(req, res) => {
      const {id} = req.params;
      const status = req.body;
      const query = {
        _id: new ObjectId(id)
      };
      const moire = {
        $set:{
          status: status,
          approvedAt: new Date(),
        }
      };
      const data = await ticketsColl.updateOne(query, moire)
      res.send(data)
    })
    
    // reject tickets
    app.patch('/tickets_reject/:id', async(req, res) => {
      const {id} = req.params;
      const {status} = req.body;
      const query = {
        _id: new ObjectId(id)
      };
      const moire = {
        $set:{
          status: status,
          rejectedAt: new Date(),
        }
      };
      const data = await ticketsColl.updateOne(query, moire)
      res.send(data)
    })

    // delete ticket
    app.delete('/tickets/:id', async (req, res) => {
      const {id} = req.params;
      const data = await ticketsColl.deleteOne({
        _id: new ObjectId(id),
      });
      res.send(data);
    })
    // get ticket 
    app.get("/tickets", async (req, res) => {
      const data = await ticketsColl.find().toArray();
      res.send(data);
    });
    // get ticket by id
    app.get("/tickets/:id", async (req, res) => {
      const { id } = req.params;
      const data = await ticketsColl.findOne({
        _id: new ObjectId(id),
      });
      res.send(data);
    });
  } finally {
    // await client.close()
  }
};
run().catch(console.dre);

app.get("/", (req, res) => {
  res.send("Surver is Runing Fine!!");
});

app.listen(port, () => {
  console.log(`Backend is Fine!! with this port ${port}`);
});
