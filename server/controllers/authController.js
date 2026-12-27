
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const Chauffeur = require("../models/Chouffeur");
const generateToken = require("../utils/generateToken");
const asyncHandler = require("../utils/asyncHandler");




const getMyProfile = asyncHandler(async (req, res) => {
  const chauffeur = await Chauffeur.findById(req.user.id)
    .select("-password");

  if (!chauffeur) {
    return res.status(404).json({
      message: "Profil chauffeur introuvable."
    });
  }

  res.status(200).json(chauffeur);
});



// controllers/chauffeurController.js
// Adaptez les chemins à votre projet

// GET /api/chauffeurs
const getChauffeurs = asyncHandler(async (req, res) => {
  const chauffeurs = await Chauffeur.find().select('-password').sort({ nom: 1 });
  res.json(chauffeurs);
});

// PUT /api/chauffeurs/:id
const updateChauffeur = asyncHandler(async (req, res) => {
  const chauffeur = await Chauffeur.findByIdAndUpdate(
    req.params.id,
    {
      $set: {
        nom: req.body.nom,
        prenom: req.body.prenom,
        email: req.body.email,
        telephone: req.body.telephone,
        CIN: req.body.CIN,
        permisConduire: req.body.permisConduire,
        disponibilite: req.body.disponibilite,
        photo: req.body.photo
      }
    },
    {
      new: true,
      runValidators: true
    }
  );

  if (!chauffeur) {
    return res.status(404).json({
      message: "Chauffeur introuvable"
    });
  }

  res.status(200).json({
    message: "Chauffeur modifié avec succès",
    chauffeur
  });
});
// DELETE /api/chauffeurs/:id
const deleteChauffeur = asyncHandler(async (req, res) => {
  const chauffeur = await Chauffeur.findByIdAndDelete(req.params.id);
  if (!chauffeur) return res.status(404).json({ message: 'Chauffeur introuvable' });
  res.json({ message: 'Chauffeur supprimé' });
});







// Création d'un compte chauffeur

const register = asyncHandler(async (req, res) => {
  const {
    nom,
    prenom,
    email,
    password,
    telephone,
    CIN,
    photo,
    permisConduire
  } = req.body;

  // Vérification des champs obligatoires
  if (!nom || !prenom || !email || !password || !CIN || !telephone || !permisConduire) {
    return res.status(400).json({
      message: "Veuillez remplir tous les champs obligatoires"
    });
  }

  const normalizedEmail = email.trim().toLowerCase();

  // CIN : exactement 8 chiffres
  if (!/^\d{8}$/.test(String(CIN))) {
    return res.status(400).json({
      message: "Le CIN doit contenir exactement 8 chiffres"
    });
  }

  // Téléphone : exactement 8 chiffres
  if (!/^\d{8}$/.test(String(telephone))) {
    return res.status(400).json({
      message: "Le numéro de téléphone doit contenir exactement 8 chiffres"
    });
  }

  // Vérifier l'unicité de l'email, CIN et téléphone
  const existingChauffeur = await Chauffeur.findOne({
    $or: [
      { email: normalizedEmail },
      { CIN: String(CIN) },
      { telephone: String(telephone) }
    ]
  });

  if (existingChauffeur) {
    return res.status(409).json({
      message: "Email, CIN ou numéro de téléphone déjà utilisé"
    });
  }

  // Hashage du mot de passe
  const hashedPassword = await bcrypt.hash(password, 12);

  const chauffeur = await Chauffeur.create({
    nom,
    prenom,
    email: normalizedEmail,
    password: hashedPassword,
    telephone: String(telephone),
    CIN: String(CIN),
    photo: photo || "",
    permisConduire
  });

  res.status(201).json({
    message: "Chauffeur créé avec succès",
    chauffeur: {
      id: chauffeur._id,
      nom: chauffeur.nom,
      prenom: chauffeur.prenom,
      email: chauffeur.email,
      telephone: chauffeur.telephone,
      CIN: chauffeur.CIN,
      photo: chauffeur.photo,
      permisConduire: chauffeur.permisConduire,
      disponibilite: chauffeur.disponibilite
    },
    token: generateToken(chauffeur._id)
  });
});


// Connexion administrateur et chauffeur
const login = asyncHandler(async (req, res) => {
  const email = req.body.email?.trim().toLowerCase();
  const password = req.body.password;

  if (!email || !password) {
    return res.status(400).json({
      message: "Email et mot de passe obligatoires"
    });
  }

  // 1. Vérification administrateur (sans hash)
  if (
    email === process.env.ADMIN_EMAIL?.trim().toLowerCase() &&
    password === process.env.ADMIN_PASSWORD
  ) {
    const token = jwt.sign(
      { role: "admin" },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || "1d" }
    );

    return res.status(200).json({
      message: "Connexion réussie",
      role: "admin",
      token,
      redirect: "/admin/dashboard"
    });
  }

  // 2. Vérification chauffeur
  const chauffeur = await Chauffeur.findOne({ email })
    .select("+password");

  if (
    !chauffeur ||
    !(await bcrypt.compare(password, chauffeur.password))
  ) {
    return res.status(401).json({
      message: "Identifiants incorrects"
    });
  }

  const token = jwt.sign(
    { id: chauffeur._id, role: "chauffeur" },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || "1d" }
  );

  return res.status(200).json({
    message: "Connexion réussie",
    role: "chauffeur",
    chauffeur: {
      id: chauffeur._id,
      nom: chauffeur.nom,
      prenom: chauffeur.prenom,
      email: chauffeur.email
    },
    token,
    redirect: "/chauffeur/dashboard"
  });
});

module.exports = { register, login ,getChauffeurs, getMyProfile, updateChauffeur, deleteChauffeur};
