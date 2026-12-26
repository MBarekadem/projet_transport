const mongoose = require("mongoose");

const chauffeurSchema = new mongoose.Schema({
  nom: {
    type: String,
    required: true
  },
  prenom: {
    type: String,
    required: true
  },
  email: {
    type: String,
    required: true,
    unique: true
  },
  password: {
    type: String,
    required: true,
    select: false
  },
  CIN: {
  type: String,
  required: true,
  unique: true,
  minlength: 8,
  maxlength: 8
},
  telephone: {
    type: String,
    required: true,
    unique: true,
    minlength: 8,
  maxlength: 8
  },
    photo: {
    type: String,
    default: ""
  },
  permisConduire: {
    type: String,
    required: true
  },
  disponibilite: {
    type: String,
    enum: ["disponible", "en_service", "indisponible"],
    default: "disponible"
  }
}, { timestamps: true });

module.exports = mongoose.model("Chauffeur", chauffeurSchema);