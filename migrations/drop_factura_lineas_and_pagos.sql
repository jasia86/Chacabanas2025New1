-- Migration: Drop factura_lineas and factura_pagos tables
-- Make a backup first!
-- Run this on the MySQL server connected to the 'chacabanas2025E' database.

-- Optional: export data before dropping
-- SELECT * FROM factura_lineas INTO OUTFILE 'C:/tmp/factura_lineas_backup.csv' FIELDS TERMINATED BY ',' ENCLOSED BY '"' LINES TERMINATED BY '\n';
-- SELECT * FROM factura_pagos INTO OUTFILE 'C:/tmp/factura_pagos_backup.csv' FIELDS TERMINATED BY ',' ENCLOSED BY '"' LINES TERMINATED BY '\n';

SET FOREIGN_KEY_CHECKS = 0;

DROP TABLE IF EXISTS factura_lineas;
DROP TABLE IF EXISTS factura_pagos;

SET FOREIGN_KEY_CHECKS = 1;

-- Verify
SHOW TABLES LIKE 'factura_lineas';
SHOW TABLES LIKE 'factura_pagos';
