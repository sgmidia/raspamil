# Subir o projeto para o GitHub

O Git já está inicializado e o remote **origin** aponta para:

`https://github.com/Gonexmidiaofc/raspamil.git`

## Enviar o código (push)

Abra o terminal **na pasta do projeto** e rode:

```bash
git push -u origin master
```

Se o GitHub pedir login:

- **Usuário:** seu usuário do GitHub (ex.: Gonexmidiaofc)
- **Senha:** use um **Personal Access Token** (não a senha da conta).  
  Crie em: GitHub → Settings → Developer settings → Personal access tokens → Generate new token.  
  Marque pelo menos **repo** e use o token no lugar da senha.

Se o repositório no GitHub já tiver commits (ex.: README criado pelo GitHub), pode ser preciso puxar antes:

```bash
git pull origin main --allow-unrelated-histories
```

(Se a branch no GitHub for `main`, depois você pode renomear a sua: `git branch -M main` e `git push -u origin main`.)

## Próximos pushes

Depois do primeiro `git push -u origin master`, para enviar novas alterações:

```bash
git add .
git commit -m "Sua mensagem"
git push
```
