# PHP + Apache image for Railway (also works on any Docker host)
FROM php:8.2-apache
RUN docker-php-ext-install pdo_mysql \
 && (a2dismod mpm_event mpm_worker || true) && a2enmod mpm_prefork rewrite \
 && sed -ri 's/AllowOverride None/AllowOverride All/' /etc/apache2/apache2.conf
COPY . /var/www/html/
RUN chown -R www-data:www-data /var/www/html/images
# Railway tells the app which port to use through $PORT
CMD sed -i "s/Listen 80$/Listen ${PORT:-80}/" /etc/apache2/ports.conf \
 && sed -i "s/:80>/:${PORT:-80}>/" /etc/apache2/sites-available/000-default.conf \
 && apache2-foreground
