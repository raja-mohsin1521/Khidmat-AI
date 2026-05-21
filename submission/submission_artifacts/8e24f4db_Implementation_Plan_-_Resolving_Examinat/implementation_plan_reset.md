# Database Reset Plan (Empty DB)

The user has requested to empty the database through the CLI. This involves dropping the existing Odoo database and recreating it to start from a clean slate.

## User Review Required

> [!CAUTION]
> **DATA LOSS WARNING**: This action will permanently delete all records, configurations, and data in the `admin` database. This cannot be undone.

## Proposed Steps

1. **Stop Odoo Server**: Ensure no active connections are holding the database.
2. **Drop Database**: Use `dropdb` from the PostgreSQL bin directory.
3. **Create Database**: Use `createdb` to recreate the empty database.
4. **Re-initialize Odoo**: Run Odoo with the `-i` flag to install all academic modules from scratch.

### [RESET] Database Sequence

#### [COMMAND] Drop & Recreate
```powershell
# Set environment variables for PG
$env:PGPASSWORD = 'admin'
$pg_path = "d:\new folder (2)\postgresql\bin"

# Drop the existing database
& "$pg_path\dropdb.exe" -h localhost -p 5432 -U admin admin

# Create a new empty database
& "$pg_path\createdb.exe" -h localhost -p 5432 -U admin admin
```

#### [COMMAND] Re-initialize Odoo
```powershell
c:\Python313\python.exe "d:\New folder (2)\server\odoo-bin" -c "d:\New folder (2)\server\odoo.conf" -i odoo19_academy,sis,examination,registration --stop-after-init
```

## Verification Plan

### Automated Tests
- Run Odoo-bin with `-i` to ensure all tables are created successfully.
- Verify through logs that the modules are loaded in a fresh database environment.

### Manual Verification
- Log in to Odoo to confirm a clean state with only the newly initialized modules.
