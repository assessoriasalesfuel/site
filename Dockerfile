# Site Assessoria Sales Fuel — Apache + PHP (o PHP roda a API de Conversões em api/meta.php)
FROM php:8.3-apache

# Permite o .htaccess (protege api/config.php) e liga compressão e cache
RUN a2enmod rewrite headers expires deflate \
 && sed -ri 's/AllowOverride None/AllowOverride All/g' /etc/apache2/apache2.conf \
 && echo "ServerName localhost" >> /etc/apache2/apache2.conf

# Cache dos arquivos estáticos (o site usa ?v= nos arquivos, então pode ser longo)
RUN printf '%s\n' \
  '<IfModule mod_expires.c>' \
  '  ExpiresActive On' \
  '  ExpiresByType image/png "access plus 30 days"' \
  '  ExpiresByType image/jpeg "access plus 30 days"' \
  '  ExpiresByType image/webp "access plus 30 days"' \
  '  ExpiresByType video/mp4 "access plus 30 days"' \
  '  ExpiresByType text/css "access plus 7 days"' \
  '  ExpiresByType application/javascript "access plus 7 days"' \
  '  ExpiresByType text/javascript "access plus 7 days"' \
  '</IfModule>' \
  '<IfModule mod_deflate.c>' \
  '  AddOutputFilterByType DEFLATE text/html text/css application/javascript text/javascript image/svg+xml' \
  '</IfModule>' \
  > /etc/apache2/conf-enabled/site-cache.conf

# O token do Meta NÃO fica na imagem: vem da variável META_TOKEN (aba "Ambiente" do Easypanel)
COPY . /var/www/html/
RUN chown -R www-data:www-data /var/www/html

EXPOSE 80
