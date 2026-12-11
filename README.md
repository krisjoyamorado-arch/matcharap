# MATCHARAP – Matcha & Coffee Shop (PHP + MySQL)

## What's new
- **Password confirmation** on sign-up (and on password change), checked live in the browser and again on the server. Passwords are stored hashed.
- **MySQL database connected** to the whole site: menu, accounts, orders, messages and subscribers all live in the database.
- **Separate dashboards**: one login page; admins go to `admin/index.php`, customers go to `customer/index.php`. Each side is blocked for the other role on the server.
- **Only @gmail.com emails** are accepted (sign-up, log in, contact form, newsletter), checked in the browser and on the server.
- **Real-time updates** (the page asks the database every few seconds, no refresh needed):
  - Admin dashboard/orders: new orders pop up within 3 seconds, stats update by themselves.
  - Customer dashboard: order status changes (New → Preparing → Out for delivery → Completed) show within 3 seconds.
  - Shop menu: product changes made by the admin show within 10 seconds.

## Folder structure
```
index.html            shop page
login.php register.php logout.php account.php
admin/                admin dashboard, orders, products, customers, inbox (+ live.php feed)
customer/             customer dashboard (+ live.php feed)
api/                  JSON endpoints used by the shop (products, orders, contact, subscribe, me)
includes/             config, database connection, login helpers, database.sql
css/ js/ images/
Dockerfile            how Railway runs the site (PHP 8.2 + Apache)
```

## Admin account
On first setup, the app creates the admin account using `ADMIN_EMAIL` and `ADMIN_PASSWORD`. Set a unique `ADMIN_PASSWORD` in the environment Apache/PHP uses before the app initializes a new database. The password is intentionally not stored in the repository.

## Run locally (XAMPP)
1. Copy the folder to `C:\xampp\htdocs\matcharap`.
2. Start Apache and MySQL, open phpMyAdmin, create an empty database named `matcharap`.
3. Set `ADMIN_PASSWORD` in the environment used by Apache/PHP, then restart Apache.
4. Open http://localhost/matcharap/ — the tables, menu and admin account are created automatically.
   (You can also import `includes/database.sql` manually, but then create the admin by signing up and changing that user's `role` to `admin` in phpMyAdmin.)

## Deploy on Railway
1. Push this folder to your GitHub repo **with the folders** (admin/, api/, customer/, css/, js/, images/, includes/). Uploading only loose files breaks the site.
2. In your Railway project: **+ New → Database → MySQL**.
3. Open your website service → **Variables** → add references to the MySQL service:
   `MYSQLHOST`, `MYSQLPORT`, `MYSQLUSER`, `MYSQLPASSWORD`, `MYSQLDATABASE` (or just `MYSQL_URL`).
   Set `ADMIN_PASSWORD` before first setup; optionally set `ADMIN_EMAIL`.
4. Redeploy. Railway uses the `Dockerfile`. Open the site once and the database is set up automatically.

Note: on Railway, product photos uploaded from the admin page are lost on redeploy (the disk resets). Put permanent photos in `images/` and push them to GitHub.

## Test checklist
- Sign up with mismatched passwords → "Passwords do not match."
- Sign up with `name@yahoo.com` → "Only @gmail.com email addresses are allowed."
- Sign up with a Gmail → redirected to log in → lands on **My Dashboard**.
- Log in as admin → lands on **Admin Dashboard**. As a customer, open `/admin/index.php` → sent back to the customer side.
- Place an order as a customer in one browser, keep the admin dashboard open in another → the order appears within 3 seconds.
- Change the order status as admin → the customer's dashboard updates within 3 seconds.
- Hide a product as admin → it disappears from the open shop page within 10 seconds.
