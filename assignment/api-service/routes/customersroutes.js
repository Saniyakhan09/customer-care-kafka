const express = require('express')
const customerroute = express.Router()
const customers = require('../controllers/customerscontroller')

customerroute.post('/customers',customers.postcustomer)
customerroute.get('/customers',customers.getcustomer)
customerroute.get('/customers/:id',customers.getagentsbyid)
module.exports = customerroute;