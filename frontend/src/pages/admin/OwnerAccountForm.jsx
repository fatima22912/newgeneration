import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useFetch } from "../../hooks/useFetch";
import { useToast } from "../../components/common/ToastProvider";
import { createOwner, listOwners, updateOwner } from "../../services/api/accountService";
import TextField from "../../components/common/TextField";
import Button from "../../components/common/Button";
import Modal from "../../components/common/Modal";
import Loader from "../../components/common/Loader";
import styles from "./OwnerAccountForm.module.css";

export default function OwnerAccountForm() {
  const { id } = useParams();
  const isEditing = Boolean(id);
  const navigate = useNavigate();
  const { showToast } = useToast();

  const { data: ownersResponse, isLoading } = useFetch(
    () => (isEditing ? listOwners({ page_size: 100 }) : Promise.resolve(null)),
    [id],
  );

  const [form, setForm] = useState({ full_name: "", email: "", phone: "", password: "" });
  const [isSaving, setIsSaving] = useState(false);
  const [temporaryPassword, setTemporaryPassword] = useState(null);

  useEffect(() => {
    if (isEditing && ownersResponse) {
      const owner = ownersResponse.data.find((o) => o.id === Number(id));
      if (owner) {
        setForm({ full_name: owner.full_name, email: owner.email, phone: owner.phone || "", password: "" });
      }
    }
  }, [ownersResponse, isEditing, id]);

  function updateField(field, value) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setIsSaving(true);
    try {
      if (isEditing) {
        await updateOwner(id, form);
        showToast("Compte mis à jour.", "success");
        navigate("/admin/comptes-proprietaires");
      } else {
        const response = await createOwner(form);
        setTemporaryPassword(true);
      }
    } catch {
      showToast("Une erreur est survenue.", "error");
    } finally {
      setIsSaving(false);
    }
  }

  if (isEditing && isLoading) return <Loader />;

  return (
    <div>
      <h1>{isEditing ? "Modifier le compte propriétaire" : "Créer un compte propriétaire"}</h1>

      <form className={styles.form} onSubmit={handleSubmit}>
        <TextField
          label="Nom complet"
          required
          value={form.full_name}
          onChange={(v) => updateField("full_name", v)}
        />
        <TextField
          label="Email"
          type="email"
          required
          value={form.email}
          onChange={(v) => updateField("email", v)}
        />
        <TextField label="Téléphone" value={form.phone} onChange={(v) => updateField("phone", v)} />
        {!isEditing && (
          <TextField
            label="Mot de passe du propriétaire"
            type="password"
            required
            minLength={12}
            maxLength={72}
            autoComplete="new-password"
            hint="Choisissez au moins 12 caractères. Il restera valable jusqu’à ce qu’il soit changé."
            value={form.password}
            onChange={(v) => updateField("password", v)}
          />
        )}

        <div className={styles.actions}>
          <Button type="button" variant="secondary" onClick={() => navigate("/admin/comptes-proprietaires")}>
            Annuler
          </Button>
          <Button type="submit" disabled={isSaving}>
            {isSaving ? "Enregistrement..." : isEditing ? "Enregistrer" : "Créer le compte"}
          </Button>
        </div>
      </form>

      <Modal
        title="Compte créé"
        isOpen={Boolean(temporaryPassword)}
        onClose={() => navigate("/admin/comptes-proprietaires")}
      >
        <p>Le compte est prêt. Transmettez au propriétaire le mot de passe que vous avez défini par un canal sûr.</p>
        <Button onClick={() => navigate("/admin/comptes-proprietaires")}>Terminé</Button>
      </Modal>
    </div>
  );
}
