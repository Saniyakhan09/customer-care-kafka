const customerModel = require("../model/customersmodel");
const agentmodel = require("../model/agentmodel");
// const jwt = require("jsonwebtoken");
const { producer } = require("../kafka/producer");


// Create a customer and push the request to Kafka
async function postcustomer(req, res) {
  try {
    const { name, status } = req.body;

    const createcustomer = await customerModel.create({ name, status });
    
    // Produce a message to Kafka so the consumer can assign an agent
    await producer.send({
      topic: "customer-request",
      messages: [
        {
          key: String(createcustomer._id),
          value: JSON.stringify({
            customerId: createcustomer._id,
            name,
            status,
          }),
        },
      ],
    });

    return res.status(201).json({
      message: "customer created & pushed to Kafka",
      createcustomer,
    });
  } catch (err) {
    return res.status(500).json({ message: `error: ${err}` });
  }
}

// Get list of all customers
async function getcustomer(req, res) {
  try {
    const getcustomer = await customerModel.find();
    return res.status(200).json({
      message: "get all customers",
      getcustomer,
    });
  } catch (err) {
    return res.status(500).json({
      message: `error: ${err}`,
    });
  }
}

// Get the agent assigned to a specific customer
async function getagentsbyid(req, res) {
  try {
    const customerid = req.params.id;
    if (!customerid)
      return res.status(400).json({ message: "customer id required" });


    // Find agents whose customerid matches the given customer
    const agents = await agentmodel
      .find({ customerid: customerid })
      .select("-__v")
      .populate("customerid", "name status");

    return res.status(200).json({
      message: "get customer by id",
      agents,
    });

  } catch (err) {
    return res.status(500).json({
      message: `error: ${err}`,
    });
  }
}
module.exports = { postcustomer, getcustomer, getagentsbyid };
