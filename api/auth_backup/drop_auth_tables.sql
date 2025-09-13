-- drop_auth_tables.sql
DROP TABLE IF EXISTS user_sessions;
DROP TABLE IF EXISTS users;

-- After running this, you can restore the auth files from the backup folder and run setup_complete_auth.php
