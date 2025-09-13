#!/bin/bash

echo "🧪 Probando conexiones API..."

# Probar API simple
echo "📡 Probando API simple (Fetch):"
curl -s "http://localhost/api/get_dashboard_stats_simple.php" | head -20

echo -e "\n\n🌐 Probando API JSONP:"
curl -s "http://localhost/api/get_dashboard_stats_jsonp.php?callback=test" | head -20

echo -e "\n\n🔍 Verificando archivos:"
if [ -f "/c/xampp/htdocs/Web Chacabana 2/api/get_dashboard_stats_simple.php" ]; then
    echo "✅ get_dashboard_stats_simple.php existe"
else
    echo "❌ get_dashboard_stats_simple.php no encontrado"
fi

if [ -f "/c/xampp/htdocs/Web Chacabana 2/api/get_dashboard_stats_jsonp.php" ]; then
    echo "✅ get_dashboard_stats_jsonp.php existe"
else
    echo "❌ get_dashboard_stats_jsonp.php no encontrado"
fi

echo -e "\n\n📊 Verificando base de datos:"
if [ -f "/c/xampp/htdocs/Web Chacabana 2/api/test_db.php" ]; then
    echo "🔗 Probando conexión DB:"
    curl -s "http://localhost/api/test_db.php"
else
    echo "❌ test_db.php no encontrado"
fi

echo -e "\n\n✅ Pruebas completadas"
