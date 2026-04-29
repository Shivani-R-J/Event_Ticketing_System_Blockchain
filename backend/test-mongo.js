const mongoose = require('mongoose');
mongoose.connect('mongodb://127.0.0.1:27017/test')
  .then(() => {
    console.log('Local MongoDB is available');
    process.exit(0);
  })
  .catch(err => {
    console.log('Local MongoDB is NOT available');
    process.exit(1);
  });
