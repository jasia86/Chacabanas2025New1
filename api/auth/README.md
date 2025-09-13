# Minimal auth

Endpoints:
- `create_tables.php` - creates `users` and `sessions` and seeds admin/admin123
- `login.php` - POST JSON {username,password} -> {success,token,user}
- `verify.php` - GET/POST checks token via Authorization: Bearer or cookie
- `logout.php` - invalidates token and clears cookie
- `generate_hash.php` - helper for generating password hashes

Notes: Cookies set as HttpOnly but not secure (for localhost). Adjust domain/secure flags for production.
