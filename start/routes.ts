/*
|--------------------------------------------------------------------------
| Routes file
|--------------------------------------------------------------------------
|
| The routes file is used for defining the HTTP routes.
|
*/
import router from '@adonisjs/core/services/router'
const UrlController = () => import('#controllers/Http/UrlController')

router.get('/', [UrlController, 'showForm'])
router.post('/shorten', [UrlController, 'store'])

router.get('/goToUrl', [UrlController, 'goToUrl']).as('UrlController.goToUrl')
router.post('/search', [UrlController, 'handleSearch']).as('go.search')

router.get('/urls/:id/edit', [UrlController, 'edit']).as('UrlController.edit') 
router.put('/links/:id', [UrlController, 'update']).as('UrlController.update')   
//router.post('/links/:id', [UrlController, 'update'])
   
router.delete('/urls/:id', [UrlController, 'destroy']).as('UrlController.destroy')
//router.post('/urls/:id', [UrlController, 'destroy'])

router.get('/:slug', [UrlController, 'redirect'])




/*
  Exemples de routes pour l'Exercice "Raccourcisseur d'URL".
  Les lignes ci-dessous sont fournies en commentaire : copiez/activez-les
  dans ce fichier pour brancher vos controllers une fois implémentés.

  Étapes recommandées (ligne-par-ligne) :
  1) Définir la route qui affiche le formulaire (GET /)
	  // router.methode de demande des données('/', 'UrlController.showForm')

  2) Définir la route qui reçoit le formulaire (POST /shorten)
	  // router.methode d'envoie('/shorten', controller et méthode qui sera exécuté)

  3) Définir la route d'administration / listing (GET /admin)
	  // router.methode de demande des données('/admin', controller et méthode qui sera exécuté)

  4) Définir la route dynamique de redirection (GET /:slug)
	  // router.methode de demande des données('/:slug', 'UrlController.redirect')

  5) ajouter une route de suppression.
    // Exemple pédagogique (REMARQUE : ne pas forcer un chemin exact ici)
    // Déclarez une route DELETE en choisissant votre chemin :
    // router.delete('<votre_chemin_de_suppression>', 'UrlController.destroy')
    // Important : le `action` et la `method` du formulaire de suppression
    // dans la view doivent correspondre exactement à la route choisie.

  Instructions supplémentaires :
  - Ne pas oublier d'importer correctement `UrlController` si vous
	 changez la configuration par défaut. Les exemples ci-dessus suivent la
	 convention Adonis (controller dans app/Controllers/Http/UrlController.ts).
  - Pour l'exercice pédagogique, vous pouvez laisser ces lignes commentées
	 et implémenter progressivement les actions du controller avant d'activer
	 chaque route.
*/
