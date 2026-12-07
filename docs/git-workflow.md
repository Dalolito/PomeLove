# Flujo de Git

Hay dos ramas fijas:

| Rama      | Qué es                                                                       |
| --------- | ---------------------------------------------------------------------------- |
| `main`    | Producción. Railway despliega automáticamente cada push a `main`.            |
| `develop` | Integración. Aquí se acumulan los cambios hasta que estén listos para salir. |

**Nadie hace commit ni push directo a `main` ni a `develop`.**

- Cada tarea sale de `develop` y vuelve a `develop` por PR.
- Para publicar, se abre un PR `develop → main` (un _release_). Al unirlo, Railway despliega.

## Ramas

Una tarea = una rama creada desde `develop` = un PR hacia `develop`. El nombre de la rama sigue el formato `<tipo>/<descripcion>`, en inglés y kebab-case. Si hay issue, lleva su número, por ejemplo `bugfix/12-sitemap-url`.

| Prefijo     | Para qué                                  |
| ----------- | ----------------------------------------- |
| `feature/`  | Funcionalidad nueva                       |
| `bugfix/`   | Corrección de un error                    |
| `hotfix/`   | Corrección urgente en producción          |
| `refactor/` | Mejora interna sin cambiar comportamiento |
| `docs/`     | Solo documentación                        |
| `chore/`    | Configuración, dependencias, CI           |

## Commits

Se usa Conventional Commits, en inglés, en imperativo y en minúscula. Ejemplo: `fix(seo): point robots to the real sitemap`.

- Tipos permitidos: `feat`, `fix`, `refactor`, `docs`, `test`, `chore`.
- Commits pequeños: cada uno compila.

## Antes del PR

```bash
git fetch && git rebase origin/develop
npm run lint && npm run typecheck && npm run format:check && npm run build
```

## Pull request

- **Base:** `develop` (`gh pr create --base develop`).
- **Título:** en inglés, con el formato de los commits.
- **Descripción:** en español, con la plantilla. La primera línea es `Closes #N` cuando hay issue.
- **Tamaño:** si pasa de ~400 líneas cambiadas, se parte en dos PRs.
- **Merge:** solo con _Squash and merge_, y la rama se borra automáticamente. Un PR con chequeos en rojo no se une.

## Después del merge

```bash
git checkout develop && git pull --prune
git branch -D <rama>   # con squash, Git cree que la rama no está unida
```

## Release a producción

Cuando `develop` tiene todo listo y probado:

1. Abre un PR `develop → main` con el título `release: <resumen>` y la lista de PRs que incluye.
2. Usa **Create a merge commit** (no squash), para que `develop` y `main` no se separen.
3. Revisa el despliegue en Railway.
4. Crea la etiqueta: `git checkout main && git pull && git tag v0.x.0 && git push --tags`.
