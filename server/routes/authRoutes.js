const router = require("express").Router();
const { register, login,getChauffeurs, updateChauffeur, deleteChauffeur } = require("../controllers/authController");

router.post("/register", register);
router.post("/login", login);
router.get('/', getChauffeurs);
router.put('/:id', updateChauffeur);
router.delete('/:id', deleteChauffeur);

module.exports = router;
