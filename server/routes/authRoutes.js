const router = require("express").Router();
const { allowRoles } = require("../middleware/roleMiddleware");
const { protect } = require("../middleware/authMiddleware");

const { register,getMyProfile, login,getChauffeurs, updateChauffeur, deleteChauffeur } = require("../controllers/authController");

router.post("/register", register);
router.post("/login", login);
router.get(
  "/me",
  protect,
  allowRoles("chauffeur"),
  getMyProfile
)
;router.get('/', getChauffeurs);
router.put('/:id', updateChauffeur);
router.delete('/:id', deleteChauffeur);

module.exports = router;
