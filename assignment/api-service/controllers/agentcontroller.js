const agentmodel = require("../model/agentmodel");

// Create a new agent and mark them as available
async function postagent(req, res) {
  try {
    const { name } = req.body;

    const agentcreate = await agentmodel.create({
      name,
      status: 'available',
      customerid: null,
    });

    return res.status(201).json({
      message: "agent created successfully",
      agentcreate,
    });
  } catch (err) {
    return res.status(500).json({
      message: `error: ${err}`
      });
  }
}

// Get list of all agents along with the customer assigned to them
async function getagents(req, res) {
  try {
     // populate() fetches customer details linked through customerid
    const agents = await agentmodel.find().populate('customerid', 'name status');
    return res.status(200).json({
      message: "get all agents",
      agents,
    });
  } catch (err) {
    return res.status(500).json({
      message: `error: ${err}`,
    });
  }
}

// Release an agent and mark them available again
async function releaseAgent(req, res) {
  try {
    const { id } = req.params;
    
    const agent = await agentmodel.findById(id);
    if (!agent) {
      return res.status(404).json({ message: "Agent not found" });
    }

    agent.status = 'available';
    agent.customerid = null;
    await agent.save();

    return res.status(200).json({
      message: "Agent released and now available",
      agent,
    });
  } catch (err) {
    return res.status(500).json({ message: `error: ${err}` });
  }
}

module.exports = { postagent, getagents, releaseAgent };
