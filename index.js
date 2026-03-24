import express from "express";
import pkg from "pg";

const { Pool } = pkg;

const app = express();
app.use(express.json());

const db = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false }
});

app.post("/sync", async (req, res) => {
  const data = req.body.data;
  const operation = req.body.operation;

  try {
    if (operation === "DELETE") {
      await db.query("DELETE FROM demandes WHERE id=$1", [req.body.id]);
    } else {
      await db.query(`
        INSERT INTO demandes(
          id, reference, type, objet, description,
          montant, fournisseur, centre_cout, status,
          demandeur_id, validateur_id, commentaire_rejet,
          created_at, updated_at, devis_retenu_id
        )
        VALUES(
          $1,$2,$3,$4,$5,
          $6,$7,$8,$9,
          $10,$11,$12,
          $13,$14,$15
        )
        ON CONFLICT (id)
        DO UPDATE SET
          reference = EXCLUDED.reference,
          type = EXCLUDED.type,
          objet = EXCLUDED.objet,
          description = EXCLUDED.description,
          montant = EXCLUDED.montant,
          fournisseur = EXCLUDED.fournisseur,
          centre_cout = EXCLUDED.centre_cout,
          status = EXCLUDED.status,
          demandeur_id = EXCLUDED.demandeur_id,
          validateur_id = EXCLUDED.validateur_id,
          commentaire_rejet = EXCLUDED.commentaire_rejet,
          created_at = EXCLUDED.created_at,
          updated_at = EXCLUDED.updated_at,
          devis_retenu_id = EXCLUDED.devis_retenu_id
      `, [
        data.id,
        data.reference,
        data.type,
        data.objet,
        data.description,
        data.montant,
        data.fournisseur,
        data.centre_cout,
        data.status,
        data.demandeur_id,
        data.validateur_id,
        data.commentaire_rejet,
        data.created_at,
        data.updated_at,
        data.devis_retenu_id
      ]);
    }

    res.send("OK");
  } catch (err) {
    console.error(err);
    res.status(500).send("error");
  }
});

app.get("/", (req, res) => {
  res.send("API OK");
});

app.listen(3000);