const mongoose = require('mongoose')

async function connecttodb(){
 await  mongoose.connect(process.env.MONGO_URL)
    console.log("connect to db")
}
module.exports = connecttodb;