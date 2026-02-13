const mongoose = require("mongoose");
const initData = require("./data.js");
const Listing = require("../models/listing.js");
const mbxGeocoding = require("@mapbox/mapbox-sdk/services/geocoding");
require("dotenv").config();

const MONGO_URL = "mongodb://127.0.0.1:27017/wanderlust";
const mapToken = process.env.MAP_TOKEN;
const geocodingClient = mbxGeocoding({ accessToken: mapToken });

main()
  .then(() => {
    console.log("connected to DB");
  })
  .catch((err) => {
    console.log(err);
  });

async function main() {
  await mongoose.connect(MONGO_URL);
}

const initDB = async () => {
  await Listing.deleteMany({});

  const listingsWithOwner = initData.data.map((obj) => ({
    ...obj,
    owner: "6933f8fc450330ef2bfd8696",
  }));

  for (let listing of listingsWithOwner) {
    let response = await geocodingClient
      .forwardGeocode({
        query: listing.location,
        limit: 1,
      })
      .send();

    listing.geometry = response.body.features[0].geometry;
  }

  await Listing.insertMany(listingsWithOwner);
  console.log("Data initialized with geometry!");
  mongoose.connection.close();
};

initDB();
