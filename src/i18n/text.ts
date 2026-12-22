const fr: Record<string, string> = {
  Home: 'Accueil', Notes: 'Notes', Reminders: 'Rappels', Files: 'Fichiers', Finance: 'Finances',
  Settings: 'Réglages', Search: 'Recherche', 'Page not found': 'Page introuvable',
  'Good morning': 'Bonjour', 'Good afternoon': 'Bon après-midi', 'Good evening': 'Bonsoir',
  'Your finances': 'Vos finances', 'Your overview': 'Vue d’ensemble', 'Coming up': 'À venir',
  'Recent note': 'Note récente', 'Recent activity': 'Activité récente', Details: 'Détails', Explore: 'Explorer', 'See all': 'Tout voir',
  'No transactions yet': 'Aucune transaction', 'No notes yet': 'Aucune note', 'Create your first note': 'Créez votre première note',
  'No upcoming reminders': 'Aucun rappel à venir', 'AVAILABLE BALANCE': 'SOLDE DISPONIBLE', Income: 'Revenus', Spent: 'Dépenses', 'THIS MONTH': 'CE MOIS-CI',
  'Opening balance:': 'Solde initial :', Edit: 'Modifier', 'Previous month': 'Mois précédent', 'Next month': 'Mois suivant',
  'Spending by category': 'Dépenses par catégorie', Transactions: 'Transactions', 'No transactions this month': 'Aucune transaction ce mois-ci',
  'Add an income or expense to see your monthly activity.': 'Ajoutez un revenu ou une dépense pour voir votre activité mensuelle.',
  Cancel: 'Annuler', Delete: 'Supprimer', 'New transaction': 'Nouvelle transaction', 'Edit transaction': 'Modifier la transaction',
  Expense: 'Dépense', 'AMOUNT · MAD': 'MONTANT · MAD', DESCRIPTION: 'DESCRIPTION', CATEGORY: 'CATÉGORIE', DATE: 'DATE',
  'Your schedule': 'Votre agenda', 'Completed reminders': 'Rappels terminés', 'Nothing completed yet': 'Aucun rappel terminé',
  'Your schedule is clear': 'Votre agenda est libre', 'Completed reminders will be listed here.': 'Les rappels terminés apparaîtront ici.',
  'Add a reminder and MyLife will alert you at the right time.': 'Ajoutez un rappel et MyLife vous avertira au bon moment.',
  'DATE AND TIME': 'DATE ET HEURE', REPEAT: 'RÉPÉTER', 'Edit reminder': 'Modifier le rappel', 'New reminder': 'Nouveau rappel',
  'Create folder': 'Créer un dossier', 'New folder': 'Nouveau dossier', 'Rename': 'Renommer', 'Move': 'Déplacer',
  'No files yet': 'Aucun fichier', 'No folders yet': 'Aucun dossier', 'Storage used': 'Stockage utilisé',
  'Search your organizer': 'Rechercher dans MyLife', 'Find something fast': 'Trouvez rapidement', 'No results': 'Aucun résultat',
  'Try another word or section.': 'Essayez un autre mot ou une autre section.', 'All': 'Tout', 'File': 'Fichier', Folder: 'Dossier',
  'Transaction': 'Transaction', 'Your settings are saved on this device.': 'Vos réglages sont enregistrés sur cet appareil.',
  Appearance: 'Apparence', System: 'Système', Light: 'Clair', Dark: 'Sombre', Language: 'Langue', English: 'Anglais',
  'Follow your device appearance': 'Suivre l’apparence de votre appareil', 'Always use the light appearance': 'Toujours utiliser le thème clair',
  'Always use the dark appearance': 'Toujours utiliser le thème sombre', 'Local backup': 'Sauvegarde locale',
  'Export backup': 'Exporter la sauvegarde', 'Restore backup': 'Restaurer la sauvegarde',
  'Backup created': 'Sauvegarde créée', 'Backup failed': 'Échec de la sauvegarde', 'Replace local data?': 'Remplacer les données locales ?',
  'Backup restored': 'Sauvegarde restaurée', 'Restore failed': 'Échec de la restauration',
};

export function translateText(value: string, language: 'en' | 'fr') {
  return language === 'fr' ? (fr[value] ?? value) : value;
}
