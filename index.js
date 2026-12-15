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
    // await client.connect();
    // TODO:when backend is deployment this line going to commet
    // await client.db("admin").command({ ping: 1 });
    console.log("Pinged your deployment!!!!");

    const db = client.db("ph_assinment_10");
    const usersColl = db.collection("user");
    const ticketsColl = db.collection("tickets");
    const sessionColl = db.collection("session");
    const BookTicketColl = db.collection("bookTicket");

    const verifyToken = async (req, res, next) => {
      try {
        const authHeader = req?.headers?.authorization;

        if (!authHeader) {
          return res.status(401).send({ message: "Unauthorized access" });
        }

        const token = authHeader.split(" ")[1];

        if (!token) {
          return res.status(401).send({ message: "Unauthorized token" });
        }

        const session = await sessionColl.findOne({ token: token });

        if (session) {
          next();
        } else {
          return res.status(401).send({ message: "Unauthorized user" });
        }
      } catch (error) {
        return res.status(500).send({ message: "Internal server error" });
      }
    };

    // Booking ticket
    app.get("/bookticket", verifyToken, async (req, res) => {
      const data = await BookTicketColl.find().toArray();
      res.send(data);
    });
    // Booking ticket get by user id
    app.get("/bookticket/:userData", verifyToken, async (req, res) => {
      const { userData } = req.params;
      const data = await BookTicketColl.find({
        userData: userData,
      }).toArray();
      res.send(data);
    });
    // booking ticket post method
    app.post("/bookticket", verifyToken, async (req, res) => {
      const body = req.body;
      const data = await BookTicketColl.insertOne(body);
      res.send(data);
    });
    // cancel booking
    app.patch("/boockticket/:id", verifyToken, async (req, res) => {
      const { id } = req.params;
      const { bookingStatus } = req.body;
      const query = {
        _id: new ObjectId(id),
      };
      const moire = {
        $set: {
          bookingStatus: bookingStatus,
          bookCancelAT: new Date(),
        },
      };
      const data = await BookTicketColl.updateOne(query, moire);
      res.send(data);
    });

    // get users
    app.get("/users", async (req, res) => {
      const data = await usersColl.find().toArray();
      res.send(data);
    });
    // get users by id
    app.get("/users/:id", verifyToken, async (req, res) => {
      const { id } = req.params;
      const query = {
        _id: new ObjectId(id),
      };
      const data = await usersColl.findOne(query);
      res.send(data);
    });
    // get users by thoes role
    app.get("/users_role/:role", verifyToken, async (req, res) => {
      const { role } = req.params;
      const data = await usersColl
        .find({
          role: role,
        })
        .toArray();
      res.send(data);
    });
    // user approve
    app.patch("/users/:id", verifyToken, async (req, res) => {
      const { id } = req.params;
      const { status } = req.body;
      const quiry = await usersColl.findOne({
        _id: new ObjectId(id),
      });
      const moire = {
        $set: {
          status: status,
          approvedAt: new Date(),
        },
      };
      const data = await usersColl.updateOne(quiry, moire);
      res.send(data);
    });
    // user delete
    app.delete("/users/:id", verifyToken, async (req, res) => {
      const { id } = req.params;
      const data = await usersColl.deleteOne({
        _id: new ObjectId(id),
      });
      res.send(data);
    });

    // advetsment ticket true
    app.patch("/tickets_advTrue/:id", verifyToken, async (req, res) => {
      const { id } = req.params;
      const { isAdvertised } = req.body;
      const query = {
        _id: new ObjectId(id),
      };
      const moire = {
        $set: {
          isAdvertised: isAdvertised,
          advAt: new Date(),
        },
      };
      const data = await ticketsColl.updateOne(query, moire);
      res.send(data);
    });
    // get advetisment tickets true
    app.get("/adv_true", verifyToken, async (req, res) => {
      const data = await ticketsColl
        .find({
          isAdvertised: true,
        })
        .toArray();
      res.send(data);
    });
    // advetsment ticket false
    app.patch("/tickets_advFalse/:id", verifyToken, async (req, res) => {
      const { id } = req.params;
      const { isAdvertised } = req.body;
      const query = {
        _id: new ObjectId(id),
      };
      const moire = {
        $set: {
          isAdvertised: isAdvertised,
          advAt: new Date(),
        },
      };
      const data = await ticketsColl.updateOne(query, moire);
      res.send(data);
    });
    // approve tickets
    app.patch("/tickets/:id", verifyToken, async (req, res) => {
      const { id } = req.params;
      const { status } = req.body;
      const query = {
        _id: new ObjectId(id),
      };
      const moire = {
        $set: {
          status: status,
          approvedAt: new Date(),
        },
      };
      const data = await ticketsColl.updateOne(query, moire);
      res.send(data);
    });
    // seating position update
    app.patch("/tickets_seatUpdate/:id", verifyToken, async (req, res) => {
      const { id } = req.params;
      const { quantity } = req.body;

      const result = await ticketsColl.updateOne(
        { _id: new ObjectId(id) },
        {
          $set: {
            quantity: quantity,
          },
        },
      );

      res.send(result);
    });

    // reject tickets
    app.patch("/tickets_reject/:id", verifyToken, async (req, res) => {
      const { id } = req.params;
      const { status } = req.body;
      const query = {
        _id: new ObjectId(id),
      };
      const moire = {
        $set: {
          status: status,
          rejectedAt: new Date(),
        },
      };
      const data = await ticketsColl.updateOne(query, moire);
      res.send(data);
    });
    // delete ticket
    app.delete("/tickets/:id", verifyToken, async (req, res) => {
      const { id } = req.params;
      const data = await ticketsColl.deleteOne({
        _id: new ObjectId(id),
      });
      res.send(data);
    });
    // get ticket
    app.get("/tickets", async (req, res) => {
      const data = await ticketsColl.find().toArray();
      res.send(data);
    });
    // get ticket by id
    app.get("/tickets/:id", verifyToken, async (req, res) => {
      const { id } = req.params;
      const data = await ticketsColl.findOne({
        _id: new ObjectId(id),
      });
      res.send(data);
    });
    // post tickets as vandor
    app.post("/tickets", verifyToken, async (req, res) => {
      const body = req.body;
      const data = await ticketsColl.insertOne(body);
      res.send(data);
    });
    // cancel ticktes
    app.patch("/tickets/:userId", verifyToken, async (req, res) => {
      const { id } = req.params;
      const { isAvalabel } = req.body;
      const query = {
        _id: new ObjectId(id),
      };
      const moire = {
        $set: {
          isAvalabel: isAvalabel,
          isAvalabelAT: new Date(),
        },
      };
      const data = await ticketsColl.updateOne(query, moire);
      res.send(data);
    });
    // avablebel ticket
    app.patch("/tickets_avalibel/:userId", verifyToken, async (req, res) => {
      const { id } = req.params;
      const { isAvalabel } = req.body;
      const query = {
        _id: new ObjectId(id),
      };
      const moire = {
        $set: {
          isAvalabel: isAvalabel,
          isAvalabelAT: new Date(),
        },
      };
      const data = await ticketsColl.updateOne(query, moire);
      res.send(data);
    });
    // get tickets by user id
    app.get("/tickets_by_userId/:userId", verifyToken, async (req, res) => {
      const { userId } = req.params;
      const data = await ticketsColl
        .find({
          createdBY: userId,
        })
        .toArray();
      res.send(data);
    });

    // get my ticket who has been booked
    app.get("/mybookings/:userId", async (req, res) => {
      const { userId } = req.params;
      const tickets = await ticketsColl
        .find({
          createdBy: userId,
        })
        .toArray();

      const ticketIds = tickets.map((ticket) => ticket._id.toString());

      const bookings = await BookTicketColl.find({
        ticketId: { $in: ticketIds },
        payment_status: "paid",
      }).toArray();

      res.send(bookings);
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
