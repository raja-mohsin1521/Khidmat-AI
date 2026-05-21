# Recovery Plan - Restore POS & KDS Configuration

The database cleanup was more aggressive than intended and removed configuration records (POS Configs, Kitchen Screens, Tables) along with the transactional data. 

I will restore these by re-loading the module data files.

## User Review Required

> [!WARNING]
> While we can restore the default configurations and sample data by updating the modules, any **custom manual changes** you made directly in the POS UI (like specific table layouts or customized screen settings) may need to be re-applied after the update.

## Proposed Actions

### 1. Module Update (Recovery)
I will run the Odoo server with the `-u` (update) flag to re-process all XML data files. This will:
- Re-create the **Kitchen Screen** definitions.
- Re-create the default **POS Shop/Restaurant** configurations.
- Re-create the default **Floors and Tables**.

**Command**:
```bash
python odoo-bin -u point_of_sale,pos_restaurant,pos_kitchen_screen_odoo
```

### 2. Verification
After the update, I will:
- Verify that the **Kitchen Screen** dashboard is visible.
- Verify that the **POS Register** is active and has tables.

## Open Questions

> [!IMPORTANT]
> Did you have many custom table layouts or specific kitchen screen filters that weren't part of the default module setup? If so, we may need to re-configure those once the system is back up.
