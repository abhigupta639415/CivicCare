import { Router } from "express";
import { reverseGeocodeCoords } from "../services/geocode.js";
import { inferWardZone } from "../config/constants.js";

const router = Router();

router.get("/reverse", async (req, res) => {
  const lat = Number(req.query.lat);
  const lng = Number(req.query.lng);
  if (Number.isNaN(lat) || Number.isNaN(lng) || Math.abs(lat) > 90 || Math.abs(lng) > 180) {
    return res.status(400).json({ error: "Valid lat and lng query parameters are required" });
  }
  try {
    const geo = await reverseGeocodeCoords(lat, lng);
    const { ward, zone } = inferWardZone({ address: geo.address, ward: geo.ward, lat, lng });
    res.json({ ...geo, ward, zone });
  } catch (err) {
    const fallback = inferWardZone({ lat, lng });
    res.json({
      address: `${lat.toFixed(5)}, ${lng.toFixed(5)}, Ranchi`,
      ward: fallback.ward,
      zone: fallback.zone,
      fallback: true,
    });
  }
});

export default router;
