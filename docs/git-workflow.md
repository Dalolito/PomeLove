# Flujo de Git

GitHub Flow: `main` siempre está estable y es lo que Railway despliega. **Nadie hace commit ni push directo a `main`.**

## Ramas

Una tarea = una rama = un PR. El nombre de la rama sigue el formato `<tipo>/<descripcion>`, en inglés y kebab-case. Si hay issue, lleva su número, por ejemplo `bugfix/12-sitemap-url`.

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
git fetch && git rebase origin/main
npm run lint && npm run typecheck && npm run format:check && npm run build
```

## Pull request

- **Título:** en inglés, con el formato de los commits.
- **Descripción:** en español, con la plantilla. La primera línea es `Closes #N` cuando hay issue.
- **Tamaño:** si pasa de ~400 líneas cambiadas, se parte en dos PRs.
- **Merge:** solo con _Squash and merge_, y la rama se borra automáticamente. Un PR con chequeos en rojo no se une.

## Después del merge

```bash
git checkout main && git pull --prune
git branch -D <rama>   # con squash, Git cree que la rama no está unida
```
