# Pokédex con React

Una segunda versión de mi Pokédex de clase. Las dos quedan separadas para poder comparar la evolución:

- [Pokédex original (`pokeapiv2`)](https://github.com/soniam08/pokeapiv2), con JavaScript.
- [Nueva Pokédex (`pokedex-react`)](https://github.com/soniam08/pokedex-react), con React y TypeScript.

## Qué cambió desde `pokeapiv2`

| | Original | Nueva versión |
| --- | --- | --- |
| Interfaz | JavaScript crea las tarjetas directamente en el DOM. | React separa la interfaz en componentes y TypeScript tipa los datos. |
| Carga de datos | Al entrar pide los detalles de 151 Pokémon en paralelo. | Muestra un catálogo incluido en el proyecto, de 12 en 12. Consulta las estadísticas de un Pokémon cuando se abre su ficha y reutiliza la respuesta durante la visita. |
| Búsqueda | Búsqueda por nombre y aviso si no hay coincidencia. | Búsqueda por nombre o número, combinable con el filtro de tipo y las colecciones. |
| Favoritos | Selección fija del proyecto de clase. | Puedes elegir tus favoritos; se guardan en el navegador. |

La nueva ficha conserva sus datos básicos aunque falle la consulta de estadísticas. Si no hay resultados, puedes ajustar los filtros sin perder la búsqueda.

## Probar la versión nueva

Con Node.js 22.12 o posterior y npm, ejecuta:

```bash
npm ci
npm run dev
```

Abre la dirección que aparezca en el terminal. `npm run build` comprueba los tipos y genera la versión estática; `npm run preview` permite probar esa compilación.

El catálogo parte de los [CSV de PokéAPI](https://github.com/PokeAPI/pokeapi/tree/master/data/v2/csv). Las estadísticas vienen de la [API pública](https://pokeapi.co/) y las imágenes del [repositorio de sprites](https://github.com/PokeAPI/sprites). Proyecto educativo no oficial.
