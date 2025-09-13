Autobackup folder for moved authentication files.

If remove_auth_system.php moved files here, you can restore them by moving files back to api/.

To restore (PowerShell):

cd 'C:\xampp\htdocs\Web Chacabana 2\api\auth_backup'
Move-Item -Path *.php -Destination ..\ -Force

Also recreate the tables by running the provided SQL or the setup script:

C:\xampp\php\php.exe ..\setup_complete_auth.php

Or run SQL file: ..\setup_users_complete.sql
