const express = require('express')
const agentroutes = express.Router()
const agents= require('../controllers/agentcontroller')

agentroutes.post('/agents',agents.postagent)
agentroutes.get('/agents',agents.getagents)
agentroutes.put('/agents/:id/release',agents.releaseAgent)
module.exports = agentroutes;