import { LightningElement, api, track } from 'lwc';
import findCasesBySubject from '@salesforce/apex/AccountCasesController.findCasesBySubject';

const COLUMNS = [
    { label: 'Sujet', fieldName: 'Subject', type: 'text' },
    { label: 'Statut', fieldName: 'Status', type: 'text' },
    { label: 'Priorité', fieldName: 'Priority', type: 'text' },
];

export default class AccountCasesSearcher extends LightningElement {

    @api recordId; // ID du compte courant

    @track cases = []; // initialisé pour éviter undefined
    @track error;

    searchTerm = '';
    columns = COLUMNS;

    // Met à jour la valeur du champ
    updateSearchTerm(event) {
        this.searchTerm = event.target.value;
    }

    // Lance la recherche
    handleSearch() {

        //  Sécurité UX : éviter appel vide
        if (!this.searchTerm || this.searchTerm.trim() === '') {
            this.error = 'Veuillez entrer un mot-clé de recherche.';
            this.cases = [];
            return;
        }

        findCasesBySubject({ 
            accountId: this.recordId, 
            subjectSearchTerm: this.searchTerm 
        })
        .then(result => {
            console.log('RESULT:', result);

            this.cases = result;
            this.error = undefined;

            //  Si aucun résultat
            if (!result || result.length === 0) {
                this.error = 'Aucun résultat trouvé.';
            }
        })
        .catch(error => {
            console.error('ERROR:', error);

            this.error = error?.body?.message || 'Erreur lors de la recherche.';
            this.cases = [];
        });
    }
}