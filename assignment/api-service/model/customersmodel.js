const mongoose = require('mongoose')

const customersSchema = new mongoose.Schema({
     name:{
        type:String,
        required:true
     },
     status:{
        type:String, 
        enum: ["pending","assigned"],
     },
    

}, {timestamp:true})
const customersModel = mongoose.model("customer",customersSchema)

module.exports = customersModel