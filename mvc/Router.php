<?php

namespace MVC;

class Router
{
    public array $getRoutes = [];
    public array $postRoutes = [];

    public function get($url, $fn)
    {
        $this->getRoutes[$url] = $fn;
    }

    public function post($url, $fn)
    {
        $this->postRoutes[$url] = $fn;
    }

    public function comprobarRutas()
    {
        session_start();

        $currentUrl = $_SERVER['PATH_INFO'] ?? '/';
        $method = $_SERVER['REQUEST_METHOD'];

        $fn = $method === 'GET'
            ? $this->getRoutes[$currentUrl] ?? null
            : $this->postRoutes[$currentUrl] ?? null;

        if ($fn) {
            call_user_func($fn, $this);
        } else {
            http_response_code(404);
            echo "Página No Encontrada";
        }
    }

    public function render($view, $datos = [])
    {
        foreach ($datos as $key => $value) {
            $$key = $value;
        }

        ob_start();
        require __DIR__ . '/../views/' . $view . '.php';
        $contenido = ob_get_clean();

        require __DIR__ . '/../views/layout.php';
    }
}
