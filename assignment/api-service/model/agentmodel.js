const mongoose = require('mongoose')

const agentSchema = new mongoose.Schema({
     name:{
        type:String,
        required:true
     },
     status:{
        type:String,
        enum: ['available', 'busy'],
        default: 'available'
     },
      customerid: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'customer',
    default: null
  }
    

}, {timestamps:true})
const agentModel = mongoose.model("agent",agentSchema)

module.exports = agentModel;