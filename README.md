# TaskFlow

Application de gestion de tâches : interface web, API REST FastAPI et persistance SQLAlchemy.

## Prérequis

- Python 3.10 ou supérieur
- pip
- PostgreSQL uniquement si vous souhaitez utiliser PostgreSQL ; SQLite est utilisé par défaut

## Démarrage local (SQLite)

Depuis la racine du projet :

```bash
python -m venv .venv
```

Activer l'environnement virtuel :

Linux / macOS :
```bash
source .venv/bin/activate
```

Windows PowerShell :
```powershell
.venv\Scripts\Activate.ps1
```

Installer les dépendances :

```bash
pip install -r requirements.txt
```

Lancer l'application :

```bash
uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
```

Ouvrir :
- Interface : http://localhost:8000
- Documentation Swagger : http://localhost:8000/docs
- Contrôle de santé : http://localhost:8000/health

La base SQLite `taskflow.db` est créée automatiquement à la racine au premier démarrage.

## Utiliser PostgreSQL

Créer une base et un utilisateur PostgreSQL, puis définir `DATABASE_URL`.

Linux / macOS :
```bash
export DATABASE_URL="postgresql+psycopg://taskflow:change_me@localhost:5432/taskflow"
```

Windows PowerShell :
```powershell
$env:DATABASE_URL="postgresql+psycopg://taskflow:change_me@localhost:5432/taskflow"
```

Puis lancer Uvicorn comme indiqué plus haut. Les tables sont créées automatiquement au démarrage.

## API

| Méthode | Endpoint | Description |
|---|---|---|
| GET | `/api/tasks` | Lister les tâches |
| GET | `/api/tasks?status_filter=todo` | Filtrer par statut |
| GET | `/api/tasks/{id}` | Lire une tâche |
| POST | `/api/tasks` | Créer une tâche |
| PATCH | `/api/tasks/{id}` | Modifier une tâche |
| DELETE | `/api/tasks/{id}` | Supprimer une tâche |
| GET | `/health` | Vérifier que l'application répond |

Statuts autorisés : `todo`, `in_progress`, `done`.

Exemple de création :

```json
{
  "title": "Préparer le déploiement",
  "description": "Créer les fichiers Docker et tester l'image",
  "status": "todo"
}
```

## Notes techniques pour le déploiement

- Le processus web écoute sur `0.0.0.0:8000`.
- La configuration de la base de données passe par la variable d'environnement `DATABASE_URL`.
- Le backend sert également les fichiers statiques du frontend.
- Le endpoint `/health` retourne `{"status":"ok"}`.
- Le démarrage crée les tables via `Base.metadata.create_all`. Pour un vrai produit, prévoir Alembic et des migrations.
- Aucun Dockerfile ni fichier Docker Compose n'est fourni volontairement : ils font partie de l'exercice DevOps.
saluuuut
