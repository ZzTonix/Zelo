/* Ativo com ou sem "11": só converte se existir o ativo cadastrado */
window.zeloTicker = function (raw, list) {
    var n = String(raw || '').trim().toUpperCase(), base = function (s) { return String(s).toUpperCase().replace(/11B?$/, ''); };
    if (!n || (list || []).some(function (i) { return i.name === n; })) return n;
    var hits = (list || []).filter(function (i) { return base(i.name) === base(n); });
    return hits.length === 1 ? hits[0].name : n;
};

(function () {
        'use strict';

        var STORAGE_KEY = 'financas_facil_v1';
        var PRIVACY_PREF_KEY = 'financas_facil_privacy_v1';
        var UI_PREFS_KEY = 'financas_facil_ui_prefs_v1';
        var LEGACY_KEYS = ['financas_facil_data', 'financas_facil_state', 'financasFacilData'];
        var TAB_ORDER = ['invest', 'expenses', 'overview', 'income', 'wealth'];
        // Registro central de idiomas. Para adicionar um idioma: incluir aqui, traduzir todos os dicionários I18N*
        // e criar o pacote de idioma do assistente (assistant-lang.js). Veja o README.
        var LANGUAGES = {
            'pt-BR': { name: 'Portugu\u00eas', dec: ',', thou: '.', date: 'dmy', speech: 'pt-BR' },
            'en': { name: 'English', dec: '.', thou: ',', date: 'mdy', speech: 'en-US' },
            'de': { name: 'Deutsch', dec: ',', thou: '.', date: 'dmy', speech: 'de-DE' },
            'es': { name: 'Espa\u00f1ol', dec: ',', thou: '.', date: 'dmy', speech: 'es-ES' }
        };
        var SUPPORTED_LANGS = Object.keys(LANGUAGES);
        var DEFAULT_LANG = 'pt-BR';
        function langInfo() { return LANGUAGES[uiFlags.language] || LANGUAGES[DEFAULT_LANG]; }
        var SUPPORTED_CURRENCIES = ['R$', '$', '\u20ac', '\u00a3', '\u00a5', 'CHF', '\u20a9', '\u20b9', '\u20bd', 'kr', 'z\u0142', '\u20ba', '\u20b2', 'S/', '\u20bf'];

        // =====================================================================
        // DICIONARIO MULTILINGUE (PT-BR, EN, DE, ES)
        // =====================================================================
        var I18N = {
            'pt-BR': {
                menuSettings: 'Configura\u00e7\u00f5es',
                menuLocalBackup: 'App Local & Backup',
                menuExportExcel: 'Exportar Excel (.xlsx)',
                menuExportCsv: 'Exportar CSV',
                menuClearAll: 'Limpar Tudo',
                settingsModalTitle: 'Configura\u00e7\u00f5es',
                settingsModalSub: 'Personalize o idioma do aplicativo e o s\u00edmbolo monet\u00e1rio exibido nos valores.',
                lblLanguage: 'Idioma',
                lblCurrency: 'S\u00edmbolo Monet\u00e1rio',
                lblCurrencyPreview: 'Pr\u00e9via do formato:',
                btnDone: 'Concluir',
                settingsUpdatedToast: 'Configura\u00e7\u00f5es atualizadas.',
                navInvest: 'Investir',
                navExpenses: 'Despesas',
                navOverview: 'Geral',
                navIncome: 'Receitas',
                navWealth: 'Patrim\u00f4nio',
                ovSelectedMonth: 'M\u00eas Selecionado',
                ovMonthBalance: 'Saldo do M\u00eas',
                statusPositive: 'Positivo',
                statusNegative: 'Negativo',
                ovCatTitle: 'Gastos por Categoria',
                ovRecentTitle: '\u00daltimas Movimenta\u00e7\u00f5es',
                ovSeeAll: 'Ver tudo',
                catOne: 'categoria',
                catMany: 'categorias',
                emptyCatMonth: 'Sem gastos registrados em {m}.',
                emptyMovMonth: 'Nenhuma movimenta\u00e7\u00e3o em {m}.',
                dividendsTitle: 'Dividendos de Investimentos',
                recurringBadge: 'Recorrente',
                installmentBadge: 'Parcela {i}',
                autoBadge: 'Autom\u00e1tico',
                invHeroTitle: 'Rendimento Mensal em Dividendos',
                invHeroAutoBadge: 'Auto em Receitas',
                invTotalQuotasLabel: 'Total de Cotas',
                invAnnualProjLabel: 'Proje\u00e7\u00e3o Anual (12m)',
                invInitCardTitle: 'Carteira Inicial de Cotas',
                invInitCardSub: 'Cadastre os ativos que voc\u00ea j\u00e1 possui (ex: MXRF11 100 0,10; HGLG11 15 1,10).',
                invInitPlaceholder: 'Ativo Cotas Dividendo (separe por ; para v\u00e1rios)',
                btnRegisterInitQuotas: 'Registrar Cotas Iniciais',
                invAddCardTitle: 'Cadastrar ativo',
                invAddCardHint: 'Para adicionar ativo, é só escrever na aba Despesas.',
                toastInvExists: 'Esse ativo já está cadastrado.',
                invAddCardSub: 'Compras por mensagem na aba Despesas somam nas cotas automaticamente.',
                lblTicker: 'C\u00f3digo / Nome do Ativo',
                invTickerPlaceholder: 'Ex: MXRF11, HGLG11, XPML11',
                lblInitQuotas: 'Cotas Iniciais',
                lblBoughtQuotas: 'Cotas Compradas',
                lblDivPerQuota: 'Dividendo / Cota ({c})',
                lblEditDivPerQuota: 'Dividendo por Cota ({c})',
                btnAddAsset: 'Cadastrar ativo',
                assetOne: 'ativo',
                assetMany: 'ativos',
                quotasSplitFmt: '{init} iniciais + {bought} compradas',
                initQuotasBadgeFmt: '{init} iniciais',
                perMonthSuffix: '/m\u00eas',
                invEmptyList: 'Nenhum ativo cadastrado. Adicione na Carteira Inicial abaixo ou digite \u201cMXRF11 10,20 5\u201d na aba Despesas.',
                invQuotaLineFmt: '{tot} cotas \u00d7 {val}/m\u00eas',
                invInitTagFmt: 'Iniciais: {q}',
                invBoughtTagFmt: 'Compradas: {q}',
                noAssetsCount: '0 ativos cadastrados',
                expQuickTitle: 'Lan\u00e7amento R\u00e1pido',
                expQuickSub: 'Ex: Mercado 120,50; Uber 18,90 ou MXRF11 10,20 5',
                expMultiBadge: 'Use ; para v\u00e1rios',
                expQuickPlaceholder: 'Ex: Almo\u00e7o 38,50; Caf\u00e9 9,00; TV 1200 12x',
                lblCategory: 'Categoria',
                catAutoAI: 'Autom\u00e1tica (IA)',
                catAllFilter: 'Todas as categorias',
                lblInstallments: 'Parcelas',
                expRecTitle: 'Despesa Fixa / Recorrente',
                expRecSub: 'Repete automaticamente nos pr\u00f3ximos meses',
                btnAddExpense: 'Registrar Despesa',
                expTotalLabel: 'Total em Despesas',
                expSearchPlaceholder: 'Buscar gasto...',
                itemOne: 'item',
                itemMany: 'itens',
                expEmptyList: 'Nenhuma despesa encontrada neste m\u00eas.',
                incNewTitle: 'Nova Receita',
                incNewSub: 'Dividendos da aba Investir entram automaticamente abaixo.',
                lblDescription: 'Descri\u00e7\u00e3o',
                incDescPlaceholder: 'Ex: Sal\u00e1rio Mensal, Projeto Extra',
                lblAmountCurrency: 'Valor ({c})',
                incRecTitle: 'Receita Recorrente (Todo M\u00eas)',
                incRecSub: 'Repete automaticamente nos pr\u00f3ximos meses',
                btnAddIncome: 'Adicionar Receita',
                incTotalLabel: 'Total de Receitas no M\u00eas',
                entryOne: 'entrada',
                entryMany: 'entradas',
                incEmptyList: 'Nenhuma receita cadastrada neste m\u00eas.',
                wlHeroTitle: 'Saldo Total Acumulado',
                wlUntilFmt: 'At\u00e9 {m}',
                wlInitialLabel: 'Saldo Inicial',
                wlMonthsAccumLabel: 'Ac\u00famulo dos Meses',
                wlInitCardTitle: 'Saldo Inicial da Carteira',
                wlInitCardSub: 'Valor de partida somado ao resultado acumulado de todos os meses.',
                btnSave: 'Salvar',
                wlHistTitle: 'Evolu\u00e7\u00e3o & Hist\u00f3rico Consolidado',
                wlHistSub: 'Receitas, despesas e saldo mensal por per\u00edodo.',
                range1M: '\u00daltimo M\u00eas',
                range3M: 'Trimestre',
                range6M: 'Semestre',
                range1Y: 'Ano',
                rangeALL: '\u00daltimos Anos',
                lblBalanceShort: 'Saldo',
                monthPickerTitle: 'Escolher M\u00eas e Ano',
                btnCurrentMonth: 'M\u00eas Atual',
                btnClose: 'Fechar',
                editModalDefault: 'Editar Registro',
                editModalAsset: 'Editar Ativo',
                editModalIncome: 'Editar Receita',
                editModalExpense: 'Editar Despesa',
                lblTickerShort: 'Ticker / Nome do Ativo',
                lblRepeatNextMonths: 'Repetir automaticamente nos pr\u00f3ximos meses',
                btnDelete: 'Excluir',
                btnSaveChanges: 'Salvar Altera\u00e7\u00f5es',
                backupModalTitle: 'App Local & Backup JSON',
                backupModalSub: 'Salve o arquivo do aplicativo no aparelho ou exporte/restaure seus backups.',
                btnSaveAppHtml: 'Salvar App Local (zelo.html)',
                btnExportJson: 'Exportar Backup (.json)',
                lblRestoreBackup: 'Restaurar Backup (.json)',
                clearModalTitle: 'Limpar Todos os Dados?',
                clearModalSub: 'Esta a\u00e7\u00e3o apagar\u00e1 permanentemente todas as despesas, receitas, investimentos, cotas iniciais e saldo inicial salvos neste navegador.',
                btnCancel: 'Cancelar',
                btnConfirmClear: 'Confirmar Limpeza',
                embedExportTitle: 'Exportar Dados',
                embedExportSub: 'Copie o conte\u00fado abaixo ou tente o link alternativo de download.',
                btnCopyContent: 'Copiar Conte\u00fado',
                btnDownloadFile: 'Baixar Arquivo',
                iframeNoticeTitle: 'Salvamento bloqueado:',
                iframeNoticeBody: 'Este navegador n\u00e3o deixa o app guardar seus dados. Exporte um backup em Configura\u00e7\u00f5es antes de fechar a p\u00e1gina.',
                runtimeErrTitle: 'Algo deu errado nesta tela.',
                btnRepairView: 'Reparar Visualiza\u00e7\u00e3o',
                toastScreenRefreshed: 'Tela atualizada.',
                toastPrivacyOn: 'Modo discreto ativado (valores ocultos).',
                toastPrivacyOff: 'Valores vis\u00edveis.',
                toastAssetRemoved: 'Ativo removido.',
                toastExpenseDeleted: 'Despesa exclu\u00edda.',
                toastIncomeDeleted: 'Receita exclu\u00edda.',
                toastChangesSaved: 'Altera\u00e7\u00f5es salvas!',
                toastRecordDeleted: 'Registro exclu\u00eddo.',
                toastAllCleared: 'Todos os dados foram limpos.',
                toastBackupRestored: 'Backup restaurado com sucesso!',
                toastInvalidJson: 'Arquivo JSON inv\u00e1lido.',
                toastInvalidBackupStruct: 'Estrutura de backup inv\u00e1lida.',
                toastInitBalSaved: 'Saldo inicial atualizado!',
                toastInitBalInvalid: 'Valor de saldo inicial inv\u00e1lido.',
                toastCopied: 'Conte\u00fado copiado para a \u00e1rea de transfer\u00eancia!',
                toastCopyManual: 'Selecione o texto acima e copie manualmente.',
                categories: {
                    'Alimenta\u00e7\u00e3o': 'Alimenta\u00e7\u00e3o',
                    'Transporte': 'Transporte',
                    'Moradia': 'Moradia',
                    'Sa\u00fade': 'Sa\u00fade',
                    'Lazer': 'Lazer',
                    'Educa\u00e7\u00e3o': 'Educa\u00e7\u00e3o',
                    'Compras': 'Compras',
                    'Investimentos': 'Investimentos',
                    'Outros': 'Outros'
                },
                incomeCategories: {
                    'Sal\u00e1rio': 'Sal\u00e1rio',
                    'Freelance': 'Freelance',
                    'Extra': 'Extra',
                    'Outros': 'Outros'
                }
            },
            'en': {
                menuSettings: 'Settings',
                menuLocalBackup: 'Local App & Backup',
                menuExportExcel: 'Export Excel (.xlsx)',
                menuExportCsv: 'Export CSV',
                menuClearAll: 'Clear All Data',
                settingsModalTitle: 'Settings',
                settingsModalSub: 'Customize the application language and the currency symbol displayed across values.',
                lblLanguage: 'Language',
                lblCurrency: 'Currency Symbol',
                lblCurrencyPreview: 'Format preview:',
                btnDone: 'Done',
                settingsUpdatedToast: 'Settings updated.',
                navInvest: 'Invest',
                navExpenses: 'Expenses',
                navOverview: 'Overview',
                navIncome: 'Income',
                navWealth: 'Wealth',
                ovSelectedMonth: 'Selected Month',
                ovMonthBalance: 'Monthly Balance',
                statusPositive: 'Positive',
                statusNegative: 'Negative',
                ovCatTitle: 'Spending by Category',
                ovRecentTitle: 'Recent Activity',
                ovSeeAll: 'See all',
                catOne: 'category',
                catMany: 'categories',
                emptyCatMonth: 'No expenses recorded in {m}.',
                emptyMovMonth: 'No activity in {m}.',
                dividendsTitle: 'Investment Dividends',
                recurringBadge: 'Recurring',
                installmentBadge: 'Installment {i}',
                autoBadge: 'Automatic',
                invHeroTitle: 'Monthly Dividend Income',
                invHeroAutoBadge: 'Auto in Income',
                invTotalQuotasLabel: 'Total Shares',
                invAnnualProjLabel: 'Annual Projection (12m)',
                invInitCardTitle: 'Initial Share Portfolio',
                invInitCardSub: 'Register assets you already own (e.g., MXRF11 100 0.10; HGLG11 15 1.10).',
                invInitPlaceholder: 'Asset Shares Dividend (separate with ; for multiple)',
                btnRegisterInitQuotas: 'Save Initial Shares',
                invAddCardTitle: 'Register asset',
                invAddCardHint: 'To add an asset, just write it in the Expenses tab.',
                toastInvExists: 'This asset is already registered.',
                invAddCardSub: 'Purchases entered in Expenses automatically add to your shares.',
                lblTicker: 'Ticker / Asset Name',
                invTickerPlaceholder: 'E.g.: AAPL, MXRF11, VOO',
                lblInitQuotas: 'Initial Shares',
                lblBoughtQuotas: 'Purchased Shares',
                lblDivPerQuota: 'Dividend / Share ({c})',
                lblEditDivPerQuota: 'Dividend per Share ({c})',
                btnAddAsset: 'Register asset',
                assetOne: 'asset',
                assetMany: 'assets',
                quotasSplitFmt: '{init} initial + {bought} purchased',
                initQuotasBadgeFmt: '{init} initial',
                perMonthSuffix: '/mo',
                invEmptyList: 'No assets registered. Add to Initial Portfolio below or type \u201cMXRF11 10.20 5\u201d in Expenses.',
                invQuotaLineFmt: '{tot} shares \u00d7 {val}/mo',
                invInitTagFmt: 'Initial: {q}',
                invBoughtTagFmt: 'Purchased: {q}',
                noAssetsCount: '0 assets registered',
                expQuickTitle: 'Quick Entry',
                expQuickSub: 'E.g.: Groceries 120.50; Uber 18.90 or MXRF11 10.20 5',
                expMultiBadge: 'Use ; for multiple',
                expQuickPlaceholder: 'E.g.: Lunch 38.50; Coffee 9.00; TV 1200 12x',
                lblCategory: 'Category',
                catAutoAI: 'Automatic (AI)',
                catAllFilter: 'All categories',
                lblInstallments: 'Installments',
                expRecTitle: 'Fixed / Recurring Expense',
                expRecSub: 'Automatically repeats in upcoming months',
                btnAddExpense: 'Add Expense',
                expTotalLabel: 'Total Expenses',
                expSearchPlaceholder: 'Search expense...',
                itemOne: 'item',
                itemMany: 'items',
                expEmptyList: 'No expenses found for this month.',
                incNewTitle: 'New Income',
                incNewSub: 'Dividends from the Invest tab appear automatically below.',
                lblDescription: 'Description',
                incDescPlaceholder: 'E.g.: Monthly Salary, Freelance Project',
                lblAmountCurrency: 'Amount ({c})',
                incRecTitle: 'Recurring Income (Every Month)',
                incRecSub: 'Automatically repeats in upcoming months',
                btnAddIncome: 'Add Income',
                incTotalLabel: 'Total Monthly Income',
                entryOne: 'entry',
                entryMany: 'entries',
                incEmptyList: 'No income recorded for this month.',
                wlHeroTitle: 'Total Accumulated Wealth',
                wlUntilFmt: 'Up to {m}',
                wlInitialLabel: 'Initial Balance',
                wlMonthsAccumLabel: 'Monthly Accumulation',
                wlInitCardTitle: 'Initial Portfolio Balance',
                wlInitCardSub: 'Starting amount added to the cumulative balance of all months.',
                btnSave: 'Save',
                wlHistTitle: 'Evolution & Consolidated History',
                wlHistSub: 'Income, expenses, and monthly balance by period.',
                range1M: 'Last Month',
                range3M: 'Quarter',
                range6M: '6 Months',
                range1Y: 'Year',
                rangeALL: 'All Years',
                lblBalanceShort: 'Balance',
                monthPickerTitle: 'Select Month & Year',
                btnCurrentMonth: 'Current Month',
                btnClose: 'Close',
                editModalDefault: 'Edit Record',
                editModalAsset: 'Edit Asset',
                editModalIncome: 'Edit Income',
                editModalExpense: 'Edit Expense',
                lblTickerShort: 'Ticker / Asset Name',
                lblRepeatNextMonths: 'Repeat automatically in upcoming months',
                btnDelete: 'Delete',
                btnSaveChanges: 'Save Changes',
                backupModalTitle: 'Local App & JSON Backup',
                backupModalSub: 'Save the app file on your device or export/restore your backups.',
                btnSaveAppHtml: 'Save Local App (zelo.html)',
                btnExportJson: 'Export Backup (.json)',
                lblRestoreBackup: 'Restore Backup (.json)',
                clearModalTitle: 'Clear All Data?',
                clearModalSub: 'This will permanently erase all expenses, income, investments, initial shares, and starting balance saved in this browser.',
                btnCancel: 'Cancel',
                btnConfirmClear: 'Confirm Clear',
                embedExportTitle: 'Export Data',
                embedExportSub: 'Copy the content below or use the alternative download link.',
                btnCopyContent: 'Copy Content',
                btnDownloadFile: 'Download File',
                iframeNoticeTitle: 'Embedded Mode:',
                iframeNoticeBody: 'This browser blocked local storage. Your data may not be kept when the page is refreshed.',
                runtimeErrTitle: 'Something went wrong on this screen.',
                btnRepairView: 'Repair View',
                toastScreenRefreshed: 'Screen refreshed.',
                toastPrivacyOn: 'Discreet mode enabled (values hidden).',
                toastPrivacyOff: 'Values visible.',
                toastAssetRemoved: 'Asset removed.',
                toastExpenseDeleted: 'Expense deleted.',
                toastIncomeDeleted: 'Income deleted.',
                toastChangesSaved: 'Changes saved!',
                toastRecordDeleted: 'Record deleted.',
                toastAllCleared: 'All data cleared.',
                toastBackupRestored: 'Backup restored successfully!',
                toastInvalidJson: 'Invalid JSON file.',
                toastInvalidBackupStruct: 'Invalid backup structure.',
                toastInitBalSaved: 'Initial balance updated!',
                toastInitBalInvalid: 'Invalid initial balance amount.',
                toastCopied: 'Content copied to clipboard!',
                toastCopyManual: 'Select the text above and copy manually.',
                categories: {
                    'Alimenta\u00e7\u00e3o': 'Food',
                    'Transporte': 'Transport',
                    'Moradia': 'Housing',
                    'Sa\u00fade': 'Health',
                    'Lazer': 'Leisure',
                    'Educa\u00e7\u00e3o': 'Education',
                    'Compras': 'Shopping',
                    'Investimentos': 'Investments',
                    'Outros': 'Other'
                },
                incomeCategories: {
                    'Sal\u00e1rio': 'Salary',
                    'Freelance': 'Freelance',
                    'Extra': 'Extra',
                    'Outros': 'Other'
                }
            },
            'de': {
                menuSettings: 'Einstellungen',
                menuLocalBackup: 'Lokale App & Backup',
                menuExportExcel: 'Excel exportieren (.xlsx)',
                menuExportCsv: 'CSV exportieren',
                menuClearAll: 'Alle Daten l\u00f6schen',
                settingsModalTitle: 'Einstellungen',
                settingsModalSub: 'Passen Sie die App-Sprache und das angezeigte W\u00e4hrungssymbol an.',
                lblLanguage: 'Sprache',
                lblCurrency: 'W\u00e4hrungssymbol',
                lblCurrencyPreview: 'Formatvorschau:',
                btnDone: 'Fertig',
                settingsUpdatedToast: 'Einstellungen aktualisiert.',
                navInvest: 'Investieren',
                navExpenses: 'Ausgaben',
                navOverview: '\u00dcbersicht',
                navIncome: 'Einnahmen',
                navWealth: 'Verm\u00f6gen',
                ovSelectedMonth: 'Gew\u00e4hlter Monat',
                ovMonthBalance: 'Monatssaldo',
                statusPositive: 'Positiv',
                statusNegative: 'Negativ',
                ovCatTitle: 'Ausgaben nach Kategorie',
                ovRecentTitle: 'Letzte Buchungen',
                ovSeeAll: 'Alle ansehen',
                catOne: 'Kategorie',
                catMany: 'Kategorien',
                emptyCatMonth: 'Keine Ausgaben in {m} erfasst.',
                emptyMovMonth: 'Keine Bewegungen in {m}.',
                dividendsTitle: 'Dividenden aus Anlagen',
                recurringBadge: 'Wiederkehrend',
                installmentBadge: 'Rate {i}',
                autoBadge: 'Automatisch',
                invHeroTitle: 'Monatliche Dividendenertr\u00e4ge',
                invHeroAutoBadge: 'Auto bei Einnahmen',
                invTotalQuotasLabel: 'Anteile gesamt',
                invAnnualProjLabel: 'Jahresprognose (12M)',
                invInitCardTitle: 'Anfangsbestand an Anteilen',
                invInitCardSub: 'Vorhandene Werte eintragen (z. B. MXRF11 100 0,10; HGLG11 15 1,10).',
                invInitPlaceholder: 'Wert Anteile Dividende (mit ; trennen)',
                btnRegisterInitQuotas: 'Anfangsanteile speichern',
                invAddCardTitle: 'Wert erfassen',
                invAddCardHint: 'Um einen Wert hinzuzuf\u00fcgen, schreiben Sie ihn einfach im Tab Ausgaben.',
                toastInvExists: 'Dieser Wert ist bereits erfasst.',
                invAddCardSub: 'K\u00e4ufe unter Ausgaben werden automatisch den Anteilen hinzugef\u00fcgt.',
                lblTicker: 'K\u00fcrzel / Name des Werts',
                invTickerPlaceholder: 'Z. B.: SAP, MXRF11, MSCI',
                lblInitQuotas: 'Anfangsanteile',
                lblBoughtQuotas: 'Gekaufte Anteile',
                lblDivPerQuota: 'Dividende / Anteil ({c})',
                lblEditDivPerQuota: 'Dividende pro Anteil ({c})',
                btnAddAsset: 'Wert erfassen',
                assetOne: 'Wert',
                assetMany: 'Werte',
                quotasSplitFmt: '{init} Anfang + {bought} gekauft',
                initQuotasBadgeFmt: '{init} Anfang',
                perMonthSuffix: '/Monat',
                invEmptyList: 'Keine Anlagen erfasst. Unten hinzuf\u00fcgen oder \u201eMXRF11 10,20 5\u201c unter Ausgaben eingeben.',
                invQuotaLineFmt: '{tot} Anteile \u00d7 {val}/Monat',
                invInitTagFmt: 'Anfang: {q}',
                invBoughtTagFmt: 'Gekauft: {q}',
                noAssetsCount: '0 Werte erfasst',
                expQuickTitle: 'Schnelleingabe',
                expQuickSub: 'Z. B.: Supermarkt 120,50; Uber 18,90 oder MXRF11 10,20 5',
                expMultiBadge: '; f\u00fcr mehrere',
                expQuickPlaceholder: 'Z. B.: Mittagessen 38,50; Kaffee 9,00; TV 1200 12x',
                lblCategory: 'Kategorie',
                catAutoAI: 'Automatisch (KI)',
                catAllFilter: 'Alle Kategorien',
                lblInstallments: 'Raten',
                expRecTitle: 'Fixe / Wiederkehrende Ausgabe',
                expRecSub: 'Wiederholt sich automatisch in den Folgemonaten',
                btnAddExpense: 'Ausgabe erfassen',
                expTotalLabel: 'Ausgaben gesamt',
                expSearchPlaceholder: 'Ausgabe suchen...',
                itemOne: 'Eintrag',
                itemMany: 'Eintr\u00e4ge',
                expEmptyList: 'Keine Ausgaben in diesem Monat gefunden.',
                incNewTitle: 'Neue Einnahme',
                incNewSub: 'Dividenden aus Investieren erscheinen unten automatisch.',
                lblDescription: 'Beschreibung',
                incDescPlaceholder: 'Z. B.: Monatsgehalt, Nebenprojekt',
                lblAmountCurrency: 'Betrag ({c})',
                incRecTitle: 'Wiederkehrende Einnahme (Monatlich)',
                incRecSub: 'Wiederholt sich automatisch in den Folgemonaten',
                btnAddIncome: 'Einnahme hinzuf\u00fcgen',
                incTotalLabel: 'Gesamteinnahmen im Monat',
                entryOne: 'Eintrag',
                entryMany: 'Eintr\u00e4ge',
                incEmptyList: 'Keine Einnahmen in diesem Monat erfasst.',
                wlHeroTitle: 'Gesamtes angesammeltes Verm\u00f6gen',
                wlUntilFmt: 'Bis {m}',
                wlInitialLabel: 'Anfangssaldo',
                wlMonthsAccumLabel: 'Monatssumme',
                wlInitCardTitle: 'Anfangssaldo des Portfolios',
                wlInitCardSub: 'Startwert, der zum Gesamtergebnis aller Monate addiert wird.',
                btnSave: 'Speichern',
                wlHistTitle: 'Entwicklung & Konsolidierter Verlauf',
                wlHistSub: 'Einnahmen, Ausgaben und Monatssaldo nach Zeitraum.',
                range1M: 'Letzter Monat',
                range3M: 'Quartal',
                range6M: 'Halbjahr',
                range1Y: 'Jahr',
                rangeALL: 'Alle Jahre',
                lblBalanceShort: 'Saldo',
                monthPickerTitle: 'Monat und Jahr w\u00e4hlen',
                btnCurrentMonth: 'Aktueller Monat',
                btnClose: 'Schlie\u00dfen',
                editModalDefault: 'Eintrag bearbeiten',
                editModalAsset: 'Wert bearbeiten',
                editModalIncome: 'Einnahme bearbeiten',
                editModalExpense: 'Ausgabe bearbeiten',
                lblTickerShort: 'K\u00fcrzel / Name des Werts',
                lblRepeatNextMonths: 'Automatisch in den n\u00e4chsten Monaten wiederholen',
                btnDelete: 'L\u00f6schen',
                btnSaveChanges: '\u00c4nderungen speichern',
                backupModalTitle: 'Lokale App & JSON-Backup',
                backupModalSub: 'Speichern Sie die App auf dem Ger\u00e4t oder exportieren/importieren Sie Backups.',
                btnSaveAppHtml: 'Lokale App speichern (zelo.html)',
                btnExportJson: 'Backup exportieren (.json)',
                lblRestoreBackup: 'Backup wiederherstellen (.json)',
                clearModalTitle: 'Alle Daten l\u00f6schen?',
                clearModalSub: 'Dadurch werden alle Ausgaben, Einnahmen, Anlagen, Anfangsanteile und der Anfangssaldo dauerhaft gel\u00f6scht.',
                btnCancel: 'Abbrechen',
                btnConfirmClear: 'L\u00f6schen best\u00e4tigen',
                embedExportTitle: 'Daten exportieren',
                embedExportSub: 'Kopieren Sie den Inhalt unten oder nutzen Sie den Download-Link.',
                btnCopyContent: 'Inhalt kopieren',
                btnDownloadFile: 'Datei herunterladen',
                iframeNoticeTitle: 'Eingebetteter Modus:',
                iframeNoticeBody: 'Dieser Browser hat die lokale Speicherung blockiert. Daten gehen beim Aktualisieren eventuell verloren.',
                runtimeErrTitle: 'Auf diesem Bildschirm ist etwas schiefgelaufen.',
                btnRepairView: 'Ansicht reparieren',
                toastScreenRefreshed: 'Ansicht aktualisiert.',
                toastPrivacyOn: 'Diskreter Modus aktiviert (Werte verborgen).',
                toastPrivacyOff: 'Werte sichtbar.',
                toastAssetRemoved: 'Wert entfernt.',
                toastExpenseDeleted: 'Ausgabe gel\u00f6scht.',
                toastIncomeDeleted: 'Einnahme gel\u00f6scht.',
                toastChangesSaved: '\u00c4nderungen gespeichert!',
                toastRecordDeleted: 'Eintrag gel\u00f6scht.',
                toastAllCleared: 'Alle Daten wurden gel\u00f6scht.',
                toastBackupRestored: 'Backup erfolgreich wiederhergestellt!',
                toastInvalidJson: 'Ung\u00fcltige JSON-Datei.',
                toastInvalidBackupStruct: 'Ung\u00fcltige Backup-Struktur.',
                toastInitBalSaved: 'Anfangssaldo aktualisiert!',
                toastInitBalInvalid: 'Ung\u00fcltiger Anfangssaldo.',
                toastCopied: 'Inhalt in die Zwischenablage kopiert!',
                toastCopyManual: 'Markieren Sie den Text oben und kopieren Sie ihn manuell.',
                categories: {
                    'Alimenta\u00e7\u00e3o': 'Ern\u00e4hrung',
                    'Transporte': 'Transport',
                    'Moradia': 'Wohnen',
                    'Sa\u00fade': 'Gesundheit',
                    'Lazer': 'Freizeit',
                    'Educa\u00e7\u00e3o': 'Bildung',
                    'Compras': 'Eink\u00e4ufe',
                    'Investimentos': 'Anlagen',
                    'Outros': 'Sonstiges'
                },
                incomeCategories: {
                    'Sal\u00e1rio': 'Gehalt',
                    'Freelance': 'Freiberuflich',
                    'Extra': 'Extra',
                    'Outros': 'Sonstiges'
                }
            },
            'es': {
                menuSettings: 'Configuraci\u00f3n',
                menuLocalBackup: 'App Local y Respaldo',
                menuExportExcel: 'Exportar Excel (.xlsx)',
                menuExportCsv: 'Exportar CSV',
                menuClearAll: 'Borrar Todo',
                settingsModalTitle: 'Configuraci\u00f3n',
                settingsModalSub: 'Personaliza el idioma de la aplicaci\u00f3n y el s\u00edmbolo monetario mostrado en los valores.',
                lblLanguage: 'Idioma',
                lblCurrency: 'S\u00edmbolo Monetario',
                lblCurrencyPreview: 'Vista previa del formato:',
                btnDone: 'Listo',
                settingsUpdatedToast: 'Configuraci\u00f3n actualizada.',
                navInvest: 'Invertir',
                navExpenses: 'Gastos',
                navOverview: 'General',
                navIncome: 'Ingresos',
                navWealth: 'Patrimonio',
                ovSelectedMonth: 'Mes Seleccionado',
                ovMonthBalance: 'Saldo del Mes',
                statusPositive: 'Positivo',
                statusNegative: 'Negativo',
                ovCatTitle: 'Gastos por Categor\u00eda',
                ovRecentTitle: '\u00daltimos Movimientos',
                ovSeeAll: 'Ver todo',
                catOne: 'categor\u00eda',
                catMany: 'categor\u00edas',
                emptyCatMonth: 'Sin gastos registrados en {m}.',
                emptyMovMonth: 'Sin movimientos en {m}.',
                dividendsTitle: 'Dividendos de Inversiones',
                recurringBadge: 'Recurrente',
                installmentBadge: 'Cuota {i}',
                autoBadge: 'Autom\u00e1tico',
                invHeroTitle: 'Rendimiento Mensual en Dividendos',
                invHeroAutoBadge: 'Auto en Ingresos',
                invTotalQuotasLabel: 'Total de Participaciones',
                invAnnualProjLabel: 'Proyecci\u00f3n Anual (12m)',
                invInitCardTitle: 'Cartera Inicial de Activos',
                invInitCardSub: 'Registra los activos que ya posees (ej: MXRF11 100 0,10; HGLG11 15 1,10).',
                invInitPlaceholder: 'Activo Cantidad Dividendo (separa con ; para varios)',
                btnRegisterInitQuotas: 'Registrar Cartera Inicial',
                invAddCardTitle: 'Registrar activo',
                invAddCardHint: 'Para agregar un activo, solo escr\u00edbelo en la pesta\u00f1a Gastos.',
                toastInvExists: 'Ese activo ya est\u00e1 registrado.',
                invAddCardSub: 'Las compras por mensaje en Gastos se suman autom\u00e1ticamente.',
                lblTicker: 'C\u00f3digo / Nombre del Activo',
                invTickerPlaceholder: 'Ej: MXRF11, HGLG11, AAPL',
                lblInitQuotas: 'Cantidad Inicial',
                lblBoughtQuotas: 'Cantidad Comprada',
                lblDivPerQuota: 'Dividendo / Unidad ({c})',
                lblEditDivPerQuota: 'Dividendo por Unidad ({c})',
                btnAddAsset: 'Registrar activo',
                assetOne: 'activo',
                assetMany: 'activos',
                quotasSplitFmt: '{init} iniciales + {bought} compradas',
                initQuotasBadgeFmt: '{init} iniciales',
                perMonthSuffix: '/mes',
                invEmptyList: 'Ning\u00fan activo registrado. Agrega en Cartera Inicial abajo o escribe \u201cMXRF11 10,20 5\u201d en Gastos.',
                invQuotaLineFmt: '{tot} unid. \u00d7 {val}/mes',
                invInitTagFmt: 'Iniciales: {q}',
                invBoughtTagFmt: 'Compradas: {q}',
                noAssetsCount: '0 activos registrados',
                expQuickTitle: 'Registro R\u00e1pido',
                expQuickSub: 'Ej: Mercado 120,50; Uber 18,90 o MXRF11 10,20 5',
                expMultiBadge: 'Usa ; para varios',
                expQuickPlaceholder: 'Ej: Almuerzo 38,50; Caf\u00e9 9,00; TV 1200 12x',
                lblCategory: 'Categor\u00eda',
                catAutoAI: 'Autom\u00e1tica (IA)',
                catAllFilter: 'Todas las categor\u00edas',
                lblInstallments: 'Cuotas',
                expRecTitle: 'Gasto Fijo / Recurrente',
                expRecSub: 'Se repite autom\u00e1ticamente en los pr\u00f3ximos meses',
                btnAddExpense: 'Registrar Gasto',
                expTotalLabel: 'Total en Gastos',
                expSearchPlaceholder: 'Buscar gasto...',
                itemOne: 'elemento',
                itemMany: 'elementos',
                expEmptyList: 'No se encontraron gastos en este mes.',
                incNewTitle: 'Nuevo Ingreso',
                incNewSub: 'Los dividendos de Invertir aparecen autom\u00e1ticamente abajo.',
                lblDescription: 'Descripci\u00f3n',
                incDescPlaceholder: 'Ej: Salario Mensual, Proyecto Extra',
                lblAmountCurrency: 'Valor ({c})',
                incRecTitle: 'Ingreso Recurrente (Cada Mes)',
                incRecSub: 'Se repite autom\u00e1ticamente en los pr\u00f3ximos meses',
                btnAddIncome: 'Agregar Ingreso',
                incTotalLabel: 'Total de Ingresos del Mes',
                entryOne: 'entrada',
                entryMany: 'entradas',
                incEmptyList: 'Ning\u00fan ingreso registrado en este mes.',
                wlHeroTitle: 'Saldo Total Acumulado',
                wlUntilFmt: 'Hasta {m}',
                wlInitialLabel: 'Saldo Inicial',
                wlMonthsAccumLabel: 'Acumulado de Meses',
                wlInitCardTitle: 'Saldo Inicial de la Cartera',
                wlInitCardSub: 'Valor inicial sumado al resultado acumulado de todos los meses.',
                btnSave: 'Guardar',
                wlHistTitle: 'Evoluci\u00f3n e Historial Consolidado',
                wlHistSub: 'Ingresos, gastos y saldo mensual por per\u00edodo.',
                range1M: '\u00daltimo Mes',
                range3M: 'Trimestre',
                range6M: 'Semestre',
                range1Y: 'A\u00f1o',
                rangeALL: '\u00daltimos A\u00f1os',
                lblBalanceShort: 'Saldo',
                monthPickerTitle: 'Elegir Mes y A\u00f1o',
                btnCurrentMonth: 'Mes Actual',
                btnClose: 'Cerrar',
                editModalDefault: 'Editar Registro',
                editModalAsset: 'Editar Activo',
                editModalIncome: 'Editar Ingreso',
                editModalExpense: 'Editar Gasto',
                lblTickerShort: 'C\u00f3digo / Nombre del Activo',
                lblRepeatNextMonths: 'Repetir autom\u00e1ticamente en los pr\u00f3ximos meses',
                btnDelete: 'Eliminar',
                btnSaveChanges: 'Guardar Cambios',
                backupModalTitle: 'App Local y Respaldo JSON',
                backupModalSub: 'Guarda el archivo de la aplicaci\u00f3n en el dispositivo o exporta/restaura tus respaldos.',
                btnSaveAppHtml: 'Guardar App Local (zelo.html)',
                btnExportJson: 'Exportar Respaldo (.json)',
                lblRestoreBackup: 'Restaurar Respaldo (.json)',
                clearModalTitle: '\u00bfBorrar Todos los Datos?',
                clearModalSub: 'Esta acci\u00f3n eliminar\u00e1 permanentemente todos los gastos, ingresos, inversiones, cartera inicial y saldo inicial guardados en este navegador.',
                btnCancel: 'Cancelar',
                btnConfirmClear: 'Confirmar Borrado',
                embedExportTitle: 'Exportar Datos',
                embedExportSub: 'Copia el contenido de abajo o usa el enlace alternativo de descarga.',
                btnCopyContent: 'Copiar Contenido',
                btnDownloadFile: 'Descargar Archivo',
                iframeNoticeTitle: 'Modo Incrustado:',
                iframeNoticeBody: 'Este navegador bloque\u00f3 el almacenamiento local. Tus datos podr\u00edan perderse al actualizar la p\u00e1gina.',
                runtimeErrTitle: 'Algo sali\u00f3 mal en esta pantalla.',
                btnRepairView: 'Reparar Vista',
                toastScreenRefreshed: 'Pantalla actualizada.',
                toastPrivacyOn: 'Modo discreto activado (valores ocultos).',
                toastPrivacyOff: 'Valores visibles.',
                toastAssetRemoved: 'Activo eliminado.',
                toastExpenseDeleted: 'Gasto eliminado.',
                toastIncomeDeleted: 'Ingreso eliminado.',
                toastChangesSaved: '\u00a1Cambios guardados!',
                toastRecordDeleted: 'Registro eliminado.',
                toastAllCleared: 'Todos los datos fueron borrados.',
                toastBackupRestored: '\u00a1Respaldo restaurado con \u00e9xito!',
                toastInvalidJson: 'Archivo JSON inv\u00e1lido.',
                toastInvalidBackupStruct: 'Estructura de respaldo inv\u00e1lida.',
                toastInitBalSaved: '\u00a1Saldo inicial actualizado!',
                toastInitBalInvalid: 'Valor de saldo inicial inv\u00e1lido.',
                toastCopied: '\u00a1Contenido copiado al portapapeles!',
                toastCopyManual: 'Selecciona el texto de arriba y c\u00f3pialo manualmente.',
                categories: {
                    'Alimenta\u00e7\u00e3o': 'Alimentaci\u00f3n',
                    'Transporte': 'Transporte',
                    'Moradia': 'Vivienda',
                    'Sa\u00fade': 'Salud',
                    'Lazer': 'Ocio',
                    'Educa\u00e7\u00e3o': 'Educaci\u00f3n',
                    'Compras': 'Compras',
                    'Investimentos': 'Inversiones',
                    'Outros': 'Otros'
                },
                incomeCategories: {
                    'Sal\u00e1rio': 'Salario',
                    'Freelance': 'Freelance',
                    'Extra': 'Extra',
                    'Outros': 'Otros'
                }
            }
        };

        // Nomes das moedas por idioma, na ordem de SUPPORTED_LANGS: pt-BR, en, de, es
        var CURRENCY_NAMES = {
            'R$': ['Real Brasileiro (BRL)', 'Brazilian Real (BRL)', 'Brasilianischer Real (BRL)', 'Real Brasileño (BRL)'],
            '$': ['Dólar (USD / CAD / AUD)', 'Dollar (USD / CAD / AUD)', 'Dollar (USD / CAD / AUD)', 'Dólar (USD / CAD / AUD)'],
            '€': ['Euro (EUR)', 'Euro (EUR)', 'Euro (EUR)', 'Euro (EUR)'],
            '£': ['Libra Esterlina (GBP)', 'Pound Sterling (GBP)', 'Pfund Sterling (GBP)', 'Libra Esterlina (GBP)'],
            '¥': ['Iene / Yuan (JPY / CNY)', 'Yen / Yuan (JPY / CNY)', 'Yen / Yuan (JPY / CNY)', 'Yen / Yuan (JPY / CNY)'],
            'CHF': ['Franco Suíço (CHF)', 'Swiss Franc (CHF)', 'Schweizer Franken (CHF)', 'Franco Suizo (CHF)'],
            '₩': ['Won Sul-Coreano (KRW)', 'South Korean Won (KRW)', 'Südkoreanischer Won (KRW)', 'Won Surcoreano (KRW)'],
            '₹': ['Rúpia Indiana (INR)', 'Indian Rupee (INR)', 'Indische Rupie (INR)', 'Rupia India (INR)'],
            '₽': ['Rublo Russo (RUB)', 'Russian Ruble (RUB)', 'Russischer Rubel (RUB)', 'Rublo Ruso (RUB)'],
            'kr': ['Coroa (SEK / NOK / DKK)', 'Krona / Krone (SEK / NOK / DKK)', 'Krone (SEK / NOK / DKK)', 'Corona (SEK / NOK / DKK)'],
            'zł': ['Złoty Polonês (PLN)', 'Polish Złoty (PLN)', 'Polnischer Złoty (PLN)', 'Esloti Polaco (PLN)'],
            '₺': ['Lira Turca (TRY)', 'Turkish Lira (TRY)', 'Türkische Lira (TRY)', 'Lira Turca (TRY)'],
            '₲': ['Guarani Paraguaio (PYG)', 'Paraguayan Guaraní (PYG)', 'Paraguayischer Guaraní (PYG)', 'Guaraní Paraguayo (PYG)'],
            'S/': ['Sol Peruano (PEN)', 'Peruvian Sol (PEN)', 'Peruanischer Sol (PEN)', 'Sol Peruano (PEN)'],
            '₿': ['Bitcoin (BTC)', 'Bitcoin (BTC)', 'Bitcoin (BTC)', 'Bitcoin (BTC)']
        };

        var I18N_EXTRA = {
            'pt-BR': {
                ttPrivacy: 'Ocultar ou mostrar valores', ttRefresh: 'Atualizar tela', ttMore: 'Mais opções',
                ttPrevMonth: 'Mês anterior', ttNextMonth: 'Próximo mês', ttPickMonth: 'Escolher mês e ano',
                ttClose: 'Fechar', ttEdit: 'Editar', ttDelete: 'Excluir', ttToggleSign: 'Inverter sinal positivo/negativo',
                ttPrevYear: 'Ano anterior', ttNextYear: 'Próximo ano', ttMainNav: 'Navegação principal',
                exTypeIncome: 'Receita', exTypeExpense: 'Despesa', exColType: 'Tipo', exColDesc: 'Descrição',
                exColCat: 'Categoria', exColMonth: 'Mês', exColValue: 'Valor', exPortfolioTitle: 'Carteira de Investimentos',
                exColAsset: 'Ativo', exColTotalQ: 'Total Cotas', exColDivQ: 'Dividendo/Cota', exColMonthlyYield: 'Rendimento Mensal',
                exSummaryWord: 'Resumo', recExpand: 'Ver todas ({n})', recCollapse: 'Recolher', errRuntimeFallback: 'Seus dados continuam salvos. Toque em Reparar para recarregar a tela.', errBootFallback: 'N\u00e3o foi poss\u00edvel abrir o app. Atualize a p\u00e1gina; se continuar, restaure um backup em Configura\u00e7\u00f5es.'
            },
            'en': {
                ttPrivacy: 'Hide or show values', ttRefresh: 'Refresh screen', ttMore: 'More options',
                ttPrevMonth: 'Previous month', ttNextMonth: 'Next month', ttPickMonth: 'Choose month and year',
                ttClose: 'Close', ttEdit: 'Edit', ttDelete: 'Delete', ttToggleSign: 'Toggle positive/negative sign',
                ttPrevYear: 'Previous year', ttNextYear: 'Next year', ttMainNav: 'Main navigation',
                exTypeIncome: 'Income', exTypeExpense: 'Expense', exColType: 'Type', exColDesc: 'Description',
                exColCat: 'Category', exColMonth: 'Month', exColValue: 'Amount', exPortfolioTitle: 'Investment Portfolio',
                exColAsset: 'Asset', exColTotalQ: 'Total Shares', exColDivQ: 'Dividend/Share', exColMonthlyYield: 'Monthly Yield',
                exSummaryWord: 'Summary', recExpand: 'Show all ({n})', recCollapse: 'Collapse', errRuntimeFallback: 'Your data is still saved. Tap Repair to reload this screen.', errBootFallback: 'Failed to start the app.'
            },
            'de': {
                ttPrivacy: 'Werte ausblenden oder anzeigen', ttRefresh: 'Ansicht aktualisieren', ttMore: 'Weitere Optionen',
                ttPrevMonth: 'Vorheriger Monat', ttNextMonth: 'Nächster Monat', ttPickMonth: 'Monat und Jahr wählen',
                ttClose: 'Schließen', ttEdit: 'Bearbeiten', ttDelete: 'Löschen', ttToggleSign: 'Vorzeichen umkehren',
                ttPrevYear: 'Vorheriges Jahr', ttNextYear: 'Nächstes Jahr', ttMainNav: 'Hauptnavigation',
                exTypeIncome: 'Einnahme', exTypeExpense: 'Ausgabe', exColType: 'Typ', exColDesc: 'Beschreibung',
                exColCat: 'Kategorie', exColMonth: 'Monat', exColValue: 'Betrag', exPortfolioTitle: 'Anlageportfolio',
                exColAsset: 'Wert', exColTotalQ: 'Anteile gesamt', exColDivQ: 'Dividende/Anteil', exColMonthlyYield: 'Monatsertrag',
                exSummaryWord: 'Zusammenfassung', recExpand: 'Alle anzeigen ({n})', recCollapse: 'Einklappen', errRuntimeFallback: 'Ihre Daten sind weiterhin gespeichert. Tippen Sie auf Reparieren, um den Bildschirm neu zu laden.', errBootFallback: 'App-Start fehlgeschlagen.'
            },
            'es': {
                ttPrivacy: 'Ocultar o mostrar valores', ttRefresh: 'Actualizar pantalla', ttMore: 'Más opciones',
                ttPrevMonth: 'Mes anterior', ttNextMonth: 'Mes siguiente', ttPickMonth: 'Elegir mes y año',
                ttClose: 'Cerrar', ttEdit: 'Editar', ttDelete: 'Eliminar', ttToggleSign: 'Invertir signo positivo/negativo',
                ttPrevYear: 'Año anterior', ttNextYear: 'Año siguiente', ttMainNav: 'Navegación principal',
                exTypeIncome: 'Ingreso', exTypeExpense: 'Gasto', exColType: 'Tipo', exColDesc: 'Descripción',
                exColCat: 'Categoría', exColMonth: 'Mes', exColValue: 'Valor', exPortfolioTitle: 'Cartera de Inversiones',
                exColAsset: 'Activo', exColTotalQ: 'Total Unidades', exColDivQ: 'Dividendo/Unidad', exColMonthlyYield: 'Rendimiento Mensual',
                exSummaryWord: 'Resumen', recExpand: 'Ver todos ({n})', recCollapse: 'Contraer', errRuntimeFallback: 'Tus datos siguen guardados. Toca Reparar para recargar la pantalla.', errBootFallback: 'Error al iniciar la app.'
            }
        };
        Object.keys(I18N_EXTRA).forEach(function (lg) {
            Object.keys(I18N_EXTRA[lg]).forEach(function (k) { I18N[lg][k] = I18N_EXTRA[lg][k]; });
        });

        var I18N_EXTRA2 = {
            'pt-BR': {
                goalsTitle: 'Metas e Objetivos', goalsSub: 'Reserve uma parte do patrimônio para cada objetivo.', goalNew: 'Nova meta',
                goalName: 'Nome da meta', goalTargetLbl: 'Valor da meta ({c})', goalReservedLbl: 'Parcela do patrimônio reservada ({c})',
                goalMain: 'Principal', goalDone: 'Concluído', goalSetMain: 'Marcar como principal', goalReservedOf: '{r} de {t}',
                goalRemaining: 'Faltam {v}', goalEtaOne: '≈ 1 mês (em {d})', goalEtaMany: '≈ {n} meses (em {d})',
                goalEtaNone: 'Sem sobra mensal média para estimar o prazo.',
                goalWarn: 'A soma reservada ({s}) ultrapassa seu patrimônio total ({w}). O mesmo dinheiro pode estar sendo contado duas vezes.',
                goalEmpty: 'Nenhuma meta criada ainda.', goalModalNew: 'Nova Meta', goalModalEdit: 'Editar Meta',
                goalInvalid: 'Informe um nome e um valor de meta válidos.', goalMainTitle: 'Meta principal',
                goalAvgNote: 'Estimativa pela sobra média mensal: {v}',
                repMenu: 'Relatório do Mês', repIn: 'Entrou (receitas + dividendos)', repOut: 'Saiu (despesas)', repSaveRate: 'Taxa de economia',
                repVillain: 'Maior vilão do mês', repNoExpenses: 'Sem despesas no mês', repVillainFmt: '{c} — {p}% das despesas ({v})',
                repCompare: 'Comparativo', repLess: 'Você gastou {v} a menos que em {m}.', repMore: 'Você gastou {v} a mais que em {m}.',
                repSame: 'Seus gastos foram iguais aos de {m}.', repNoPrev: 'Sem mês anterior para comparar.', repCopy: 'Copiar Resumo',
                repTitleFmt: 'Relatório de {m}',
                allocTitle: 'Alocação da Carteira', allocByQuotas: 'Por Cotas', allocByIncome: 'Por Renda',
                allocWarnQuotas: '{n} concentra {p}% das cotas da carteira.', allocWarnIncome: '{n} gera {p}% dos dividendos mensais.'
            },
            'en': {
                goalsTitle: 'Goals & Objectives', goalsSub: 'Set aside part of your wealth for each objective.', goalNew: 'New goal',
                goalName: 'Goal name', goalTargetLbl: 'Goal amount ({c})', goalReservedLbl: 'Wealth set aside ({c})',
                goalMain: 'Main', goalDone: 'Completed', goalSetMain: 'Mark as main', goalReservedOf: '{r} of {t}',
                goalRemaining: '{v} to go', goalEtaOne: '≈ 1 month (by {d})', goalEtaMany: '≈ {n} months (by {d})',
                goalEtaNone: 'No average monthly surplus to estimate a timeline.',
                goalWarn: 'The reserved total ({s}) exceeds your total wealth ({w}). The same money may be counted twice.',
                goalEmpty: 'No goals yet.', goalModalNew: 'New Goal', goalModalEdit: 'Edit Goal',
                goalInvalid: 'Enter a valid name and goal amount.', goalMainTitle: 'Main goal',
                goalAvgNote: 'Estimate based on average monthly surplus: {v}',
                repMenu: 'Monthly Report', repIn: 'Came in (income + dividends)', repOut: 'Went out (expenses)', repSaveRate: 'Savings rate',
                repVillain: 'Biggest spending category', repNoExpenses: 'No expenses this month', repVillainFmt: '{c} — {p}% of expenses ({v})',
                repCompare: 'Comparison', repLess: 'You spent {v} less than in {m}.', repMore: 'You spent {v} more than in {m}.',
                repSame: 'Your spending matched {m}.', repNoPrev: 'No previous month to compare.', repCopy: 'Copy Summary',
                repTitleFmt: 'Report for {m}',
                allocTitle: 'Portfolio Allocation', allocByQuotas: 'By Shares', allocByIncome: 'By Income',
                allocWarnQuotas: '{n} holds {p}% of the portfolio shares.', allocWarnIncome: '{n} generates {p}% of monthly dividends.'
            },
            'de': {
                goalsTitle: 'Ziele & Vorhaben', goalsSub: 'Reservieren Sie einen Teil des Vermögens für jedes Ziel.', goalNew: 'Neues Ziel',
                goalName: 'Name des Ziels', goalTargetLbl: 'Zielbetrag ({c})', goalReservedLbl: 'Reservierter Vermögensanteil ({c})',
                goalMain: 'Hauptziel', goalDone: 'Erreicht', goalSetMain: 'Als Hauptziel markieren', goalReservedOf: '{r} von {t}',
                goalRemaining: 'Es fehlen {v}', goalEtaOne: '≈ 1 Monat (bis {d})', goalEtaMany: '≈ {n} Monate (bis {d})',
                goalEtaNone: 'Kein durchschnittlicher Monatsüberschuss für eine Prognose.',
                goalWarn: 'Die reservierte Summe ({s}) übersteigt Ihr Gesamtvermögen ({w}). Dasselbe Geld könnte doppelt gezählt sein.',
                goalEmpty: 'Noch keine Ziele.', goalModalNew: 'Neues Ziel', goalModalEdit: 'Ziel bearbeiten',
                goalInvalid: 'Geben Sie einen gültigen Namen und Zielbetrag ein.', goalMainTitle: 'Hauptziel',
                goalAvgNote: 'Schätzung basiert auf dem durchschnittlichen Monatsüberschuss: {v}',
                repMenu: 'Monatsbericht', repIn: 'Eingenommen (Einnahmen + Dividenden)', repOut: 'Ausgegeben (Ausgaben)', repSaveRate: 'Sparquote',
                repVillain: 'Größter Kostentreiber', repNoExpenses: 'Keine Ausgaben im Monat', repVillainFmt: '{c} — {p}% der Ausgaben ({v})',
                repCompare: 'Vergleich', repLess: 'Sie haben {v} weniger ausgegeben als in {m}.', repMore: 'Sie haben {v} mehr ausgegeben als in {m}.',
                repSame: 'Ihre Ausgaben entsprachen denen von {m}.', repNoPrev: 'Kein Vormonat zum Vergleichen.', repCopy: 'Zusammenfassung kopieren',
                repTitleFmt: 'Bericht für {m}',
                allocTitle: 'Portfolio-Verteilung', allocByQuotas: 'Nach Anteilen', allocByIncome: 'Nach Ertrag',
                allocWarnQuotas: '{n} macht {p}% der Portfolio-Anteile aus.', allocWarnIncome: '{n} erzeugt {p}% der monatlichen Dividenden.'
            },
            'es': {
                goalsTitle: 'Metas y Objetivos', goalsSub: 'Reserva una parte del patrimonio para cada objetivo.', goalNew: 'Nueva meta',
                goalName: 'Nombre de la meta', goalTargetLbl: 'Valor de la meta ({c})', goalReservedLbl: 'Parte del patrimonio reservada ({c})',
                goalMain: 'Principal', goalDone: 'Completada', goalSetMain: 'Marcar como principal', goalReservedOf: '{r} de {t}',
                goalRemaining: 'Faltan {v}', goalEtaOne: '≈ 1 mes (en {d})', goalEtaMany: '≈ {n} meses (en {d})',
                goalEtaNone: 'Sin excedente mensual promedio para estimar el plazo.',
                goalWarn: 'La suma reservada ({s}) supera tu patrimonio total ({w}). El mismo dinero podría estar contado dos veces.',
                goalEmpty: 'Aún no hay metas.', goalModalNew: 'Nueva Meta', goalModalEdit: 'Editar Meta',
                goalInvalid: 'Ingresa un nombre y un valor de meta válidos.', goalMainTitle: 'Meta principal',
                goalAvgNote: 'Estimación según el excedente mensual promedio: {v}',
                repMenu: 'Informe del Mes', repIn: 'Entró (ingresos + dividendos)', repOut: 'Salió (gastos)', repSaveRate: 'Tasa de ahorro',
                repVillain: 'Mayor gasto del mes', repNoExpenses: 'Sin gastos en el mes', repVillainFmt: '{c} — {p}% de los gastos ({v})',
                repCompare: 'Comparativo', repLess: 'Gastaste {v} menos que en {m}.', repMore: 'Gastaste {v} más que en {m}.',
                repSame: 'Tus gastos fueron iguales a los de {m}.', repNoPrev: 'Sin mes anterior para comparar.', repCopy: 'Copiar Resumen',
                repTitleFmt: 'Informe de {m}',
                allocTitle: 'Distribución de la Cartera', allocByQuotas: 'Por Unidades', allocByIncome: 'Por Renta',
                allocWarnQuotas: '{n} concentra el {p}% de las unidades de la cartera.', allocWarnIncome: '{n} genera el {p}% de los dividendos mensuales.'
            }
        };
        Object.keys(I18N_EXTRA2).forEach(function (lg) {
            Object.keys(I18N_EXTRA2[lg]).forEach(function (k) { I18N[lg][k] = I18N_EXTRA2[lg][k]; });
        });

        var I18N_EXTRA3 = {
            'pt-BR': {
                menuFeedback: 'Feedbacks', ttDuplicate: 'Duplicar', toastExpenseDuplicated: 'Despesa duplicada neste mês.',
                csvColRecurring: 'Recorrente', csvColInstallment: 'Parcela', csvColReserved: 'Reservado', csvColMain: 'Principal',
                csvTypeAsset: 'Ativo', csvTypeInitial: 'Saldo Inicial', csvTypeGoal: 'Meta', csvYes: 'Sim', csvNo: 'Não',
                menuImportCsv: 'Importar CSV', csvImportTitle: 'Importar CSV', csvImportFound: 'Encontrados no arquivo:',
                csvCountTx: '{n} lançamentos', csvCountAsset: '{n} ativos', csvCountGoal: '{n} metas', csvCountInit: 'saldo inicial',
                csvImportMerge: 'Adicionar aos dados atuais', csvImportReplace: 'Restaurar este backup',
                csvImportHint: 'Isso substitui todos os dados atuais pelos do arquivo.',
                csvImportEmpty: 'Nenhum registro válido encontrado no arquivo.', csvImportDone: 'Importação concluída: {n} registros.'
            },
            'en': {
                menuFeedback: 'Feedback', ttDuplicate: 'Duplicate', toastExpenseDuplicated: 'Expense duplicated in this month.',
                csvColRecurring: 'Recurring', csvColInstallment: 'Installment', csvColReserved: 'Reserved', csvColMain: 'Main',
                csvTypeAsset: 'Asset', csvTypeInitial: 'Initial Balance', csvTypeGoal: 'Goal', csvYes: 'Yes', csvNo: 'No',
                menuImportCsv: 'Import CSV', csvImportTitle: 'Import CSV', csvImportFound: 'Found in file:',
                csvCountTx: '{n} entries', csvCountAsset: '{n} assets', csvCountGoal: '{n} goals', csvCountInit: 'initial balance',
                csvImportMerge: 'Add to current data', csvImportReplace: 'Restore this backup',
                csvImportHint: 'This replaces all current data with the file contents.',
                csvImportEmpty: 'No valid records found in the file.', csvImportDone: 'Import finished: {n} records.'
            },
            'de': {
                menuFeedback: 'Feedback', ttDuplicate: 'Duplizieren', toastExpenseDuplicated: 'Ausgabe in diesem Monat dupliziert.',
                csvColRecurring: 'Wiederkehrend', csvColInstallment: 'Rate', csvColReserved: 'Reserviert', csvColMain: 'Hauptziel',
                csvTypeAsset: 'Wert', csvTypeInitial: 'Anfangssaldo', csvTypeGoal: 'Ziel', csvYes: 'Ja', csvNo: 'Nein',
                menuImportCsv: 'CSV importieren', csvImportTitle: 'CSV importieren', csvImportFound: 'In der Datei gefunden:',
                csvCountTx: '{n} Buchungen', csvCountAsset: '{n} Werte', csvCountGoal: '{n} Ziele', csvCountInit: 'Anfangssaldo',
                csvImportMerge: 'Zu aktuellen Daten hinzufügen', csvImportReplace: 'Dieses Backup wiederherstellen',
                csvImportHint: 'Dadurch werden alle aktuellen Daten durch die der Datei ersetzt.',
                csvImportEmpty: 'Keine gültigen Einträge in der Datei gefunden.', csvImportDone: 'Import abgeschlossen: {n} Einträge.'
            },
            'es': {
                menuFeedback: 'Feedback', ttDuplicate: 'Duplicar', toastExpenseDuplicated: 'Gasto duplicado en este mes.',
                csvColRecurring: 'Recurrente', csvColInstallment: 'Cuota', csvColReserved: 'Reservado', csvColMain: 'Principal',
                csvTypeAsset: 'Activo', csvTypeInitial: 'Saldo Inicial', csvTypeGoal: 'Meta', csvYes: 'Sí', csvNo: 'No',
                menuImportCsv: 'Importar CSV', csvImportTitle: 'Importar CSV', csvImportFound: 'Encontrado en el archivo:',
                csvCountTx: '{n} movimientos', csvCountAsset: '{n} activos', csvCountGoal: '{n} metas', csvCountInit: 'saldo inicial',
                csvImportMerge: 'Añadir a los datos actuales', csvImportReplace: 'Restaurar esta copia',
                csvImportHint: 'Esto reemplaza todos los datos actuales por los del archivo.',
                csvImportEmpty: 'No se encontraron registros válidos en el archivo.', csvImportDone: 'Importación completada: {n} registros.'
            }
        };
        Object.keys(I18N_EXTRA3).forEach(function (lg) {
            Object.keys(I18N_EXTRA3[lg]).forEach(function (k) { I18N[lg][k] = I18N_EXTRA3[lg][k]; });
        });

        var I18N_EXTRA4 = {
            'pt-BR': {
                lockTitle: 'Bloqueio do app', lockOff: 'Desativado', lockOn: 'Ativado',
                lockStatusOff: 'Proteja o app com um PIN de 4 a 6 números.',
                lockStatusOn: 'O app pede o PIN ao abrir e depois de 1 minuto fora dele.',
                lockSetPin: 'Ativar bloqueio com PIN', lockChangePin: 'Alterar PIN', lockRemove: 'Desativar bloqueio', lockNow: 'Bloquear agora',
                lockBioEnable: 'Ativar biometria', lockBioDisable: 'Desativar biometria',
                lockBioUnavailable: 'Biometria disponível apenas em site com HTTPS e aparelho compatível.',
                lockEnter: 'Digite seu PIN', lockWrong: 'PIN incorreto', lockWait: 'Muitas tentativas. Aguarde {s}s.', lockUseBio: 'Usar biometria',
                pinCurrent: 'PIN atual', pinNew: 'Novo PIN (4 a 6 números)', pinConfirm: 'Confirmar novo PIN',
                pinMismatch: 'Os PINs não coincidem.', pinInvalid: 'Use de 4 a 6 números.', pinCurrentWrong: 'PIN atual incorreto.',
                pinSavedToast: 'Bloqueio ativado.', pinChangedToast: 'PIN alterado.', pinRemovedToast: 'Bloqueio desativado.',
                bioOnToast: 'Biometria ativada.', bioOffToast: 'Biometria desativada.', bioFailToast: 'Não foi possível usar a biometria.',
                lockForgotHint: 'Se esquecer o PIN, não há como recuperar: faça um backup em JSON antes de ativar.',
                pinModalSet: 'Ativar bloqueio', pinModalChange: 'Alterar PIN', pinModalRemove: 'Desativar bloqueio'
            },
            'en': {
                lockTitle: 'App lock', lockOff: 'Off', lockOn: 'On',
                lockStatusOff: 'Protect the app with a 4 to 6 digit PIN.',
                lockStatusOn: 'The app asks for the PIN on open and after 1 minute away.',
                lockSetPin: 'Turn on PIN lock', lockChangePin: 'Change PIN', lockRemove: 'Turn off lock', lockNow: 'Lock now',
                lockBioEnable: 'Enable biometrics', lockBioDisable: 'Disable biometrics',
                lockBioUnavailable: 'Biometrics only work on an HTTPS site with a compatible device.',
                lockEnter: 'Enter your PIN', lockWrong: 'Wrong PIN', lockWait: 'Too many attempts. Wait {s}s.', lockUseBio: 'Use biometrics',
                pinCurrent: 'Current PIN', pinNew: 'New PIN (4 to 6 digits)', pinConfirm: 'Confirm new PIN',
                pinMismatch: 'The PINs do not match.', pinInvalid: 'Use 4 to 6 digits.', pinCurrentWrong: 'Current PIN is wrong.',
                pinSavedToast: 'Lock enabled.', pinChangedToast: 'PIN changed.', pinRemovedToast: 'Lock disabled.',
                bioOnToast: 'Biometrics enabled.', bioOffToast: 'Biometrics disabled.', bioFailToast: 'Could not use biometrics.',
                lockForgotHint: 'If you forget the PIN it cannot be recovered: make a JSON backup before turning it on.',
                pinModalSet: 'Turn on lock', pinModalChange: 'Change PIN', pinModalRemove: 'Turn off lock'
            },
            'de': {
                lockTitle: 'App-Sperre', lockOff: 'Aus', lockOn: 'An',
                lockStatusOff: 'Schützen Sie die App mit einer 4- bis 6-stelligen PIN.',
                lockStatusOn: 'Die App fragt beim Öffnen und nach 1 Minute Abwesenheit nach der PIN.',
                lockSetPin: 'PIN-Sperre aktivieren', lockChangePin: 'PIN ändern', lockRemove: 'Sperre deaktivieren', lockNow: 'Jetzt sperren',
                lockBioEnable: 'Biometrie aktivieren', lockBioDisable: 'Biometrie deaktivieren',
                lockBioUnavailable: 'Biometrie funktioniert nur auf einer HTTPS-Seite mit kompatiblem Gerät.',
                lockEnter: 'PIN eingeben', lockWrong: 'Falsche PIN', lockWait: 'Zu viele Versuche. Bitte {s}s warten.', lockUseBio: 'Biometrie verwenden',
                pinCurrent: 'Aktuelle PIN', pinNew: 'Neue PIN (4 bis 6 Ziffern)', pinConfirm: 'Neue PIN bestätigen',
                pinMismatch: 'Die PINs stimmen nicht überein.', pinInvalid: 'Verwenden Sie 4 bis 6 Ziffern.', pinCurrentWrong: 'Aktuelle PIN ist falsch.',
                pinSavedToast: 'Sperre aktiviert.', pinChangedToast: 'PIN geändert.', pinRemovedToast: 'Sperre deaktiviert.',
                bioOnToast: 'Biometrie aktiviert.', bioOffToast: 'Biometrie deaktiviert.', bioFailToast: 'Biometrie konnte nicht verwendet werden.',
                lockForgotHint: 'Eine vergessene PIN lässt sich nicht wiederherstellen: Erstellen Sie vorher ein JSON-Backup.',
                pinModalSet: 'Sperre aktivieren', pinModalChange: 'PIN ändern', pinModalRemove: 'Sperre deaktivieren'
            },
            'es': {
                lockTitle: 'Bloqueo de la app', lockOff: 'Desactivado', lockOn: 'Activado',
                lockStatusOff: 'Protege la app con un PIN de 4 a 6 números.',
                lockStatusOn: 'La app pide el PIN al abrir y tras 1 minuto fuera de ella.',
                lockSetPin: 'Activar bloqueo con PIN', lockChangePin: 'Cambiar PIN', lockRemove: 'Desactivar bloqueo', lockNow: 'Bloquear ahora',
                lockBioEnable: 'Activar biometría', lockBioDisable: 'Desactivar biometría',
                lockBioUnavailable: 'La biometría solo funciona en un sitio con HTTPS y un dispositivo compatible.',
                lockEnter: 'Ingresa tu PIN', lockWrong: 'PIN incorrecto', lockWait: 'Demasiados intentos. Espera {s}s.', lockUseBio: 'Usar biometría',
                pinCurrent: 'PIN actual', pinNew: 'Nuevo PIN (4 a 6 números)', pinConfirm: 'Confirmar nuevo PIN',
                pinMismatch: 'Los PIN no coinciden.', pinInvalid: 'Usa de 4 a 6 números.', pinCurrentWrong: 'El PIN actual es incorrecto.',
                pinSavedToast: 'Bloqueo activado.', pinChangedToast: 'PIN cambiado.', pinRemovedToast: 'Bloqueo desactivado.',
                bioOnToast: 'Biometría activada.', bioOffToast: 'Biometría desactivada.', bioFailToast: 'No se pudo usar la biometría.',
                lockForgotHint: 'Si olvidas el PIN no hay forma de recuperarlo: haz una copia JSON antes.',
                pinModalSet: 'Activar bloqueo', pinModalChange: 'Cambiar PIN', pinModalRemove: 'Desactivar bloqueo'
            }
        };
        Object.keys(I18N_EXTRA4).forEach(function (lg) {
            Object.keys(I18N_EXTRA4[lg]).forEach(function (k) { I18N[lg][k] = I18N_EXTRA4[lg][k]; });
        });

        var I18N_EXTRA5 = {
            'pt-BR': {
                fixedDueDayLbl: 'Dia do mês em que ativa (opcional)', fixedDueDayPh: 'Ex.: 5',
                fixedDueDayHint: 'Só conta a partir desse dia no mês atual. Os dias 30 e 31 valem como o último dia do mês.',
                badgeCounted: 'Contabilizada', badgePending: 'Pendente', badgeDay: 'Dia {d}', badgeLastDay: 'Último dia',
                pendingListTitle: 'Pendentes (não contabilizadas)', ttToggleCounted: 'Contabilizar ou deixar pendente neste mês'
            },
            'en': {
                fixedDueDayLbl: 'Day of the month it activates (optional)', fixedDueDayPh: 'E.g. 5',
                fixedDueDayHint: 'Counts only from this day in the current month. Days 30 and 31 mean the last day of the month.',
                badgeCounted: 'Counted', badgePending: 'Pending', badgeDay: 'Day {d}', badgeLastDay: 'Last day',
                pendingListTitle: 'Pending (not counted)', ttToggleCounted: 'Count or leave pending this month'
            },
            'de': {
                fixedDueDayLbl: 'Tag des Monats der Aktivierung (optional)', fixedDueDayPh: 'z. B. 5',
                fixedDueDayHint: 'Zählt im aktuellen Monat erst ab diesem Tag. Tag 30 und 31 bedeuten den letzten Tag des Monats.',
                badgeCounted: 'Gezählt', badgePending: 'Ausstehend', badgeDay: 'Tag {d}', badgeLastDay: 'Letzter Tag',
                pendingListTitle: 'Ausstehend (nicht gezählt)', ttToggleCounted: 'In diesem Monat zählen oder ausstehend lassen'
            },
            'es': {
                fixedDueDayLbl: 'Día del mes en que se activa (opcional)', fixedDueDayPh: 'Ej.: 5',
                fixedDueDayHint: 'Cuenta solo desde ese día en el mes actual. Los días 30 y 31 equivalen al último día del mes.',
                badgeCounted: 'Contabilizada', badgePending: 'Pendiente', badgeDay: 'Día {d}', badgeLastDay: 'Último día',
                pendingListTitle: 'Pendientes (no contabilizadas)', ttToggleCounted: 'Contabilizar o dejar pendiente este mes'
            }
        };
        Object.keys(I18N_EXTRA5).forEach(function (lg) {
            Object.keys(I18N_EXTRA5[lg]).forEach(function (k) { I18N[lg][k] = I18N_EXTRA5[lg][k]; });
        });

        var I18N_EXTRA6 = {
            'pt-BR': {
                futureDueTitle: 'Dia de ativação nos meses futuros',
                futureDueSub: 'Quando ligado, fixas com dia definido ficam pendentes nos meses futuros até o dia chegar.',
                menuShare: 'Compartilhar', shareTitle: 'Compartilhar o Zelô', shareIntro: 'O Zelô ajuda você a organizar receitas, despesas, investimentos e patrimônio em um só lugar, direto no navegador do celular. Compartilhe com quem também quer cuidar melhor do dinheiro.', shareLinkLabel: 'Link para compartilhar', btnCopyLink: 'Copiar link', btnShareNow: 'Enviar para um contato', toastLinkCopied: 'Link copiado.', shareCopyFail: 'Não foi possível copiar. Selecione e copie o link manualmente.', shareMsg: 'Conheça o Zelô: organize receitas, despesas, investimentos e patrimônio em um só lugar.',
                menuHelp: 'Ajuda', helpTitle: 'Ajuda', helpSub: 'Como colocar o Zelô na tela inicial do celular:',
                helpStep1: 'Abra o Zelô no navegador do celular.',
                helpStep2: 'Toque nos três pontinhos do navegador.',
                helpStep3: 'Toque em “Instalar e criar atalho”.',
                helpStep4: 'Toque em “Criar atalho” para confirmar.',
                helpDone: 'Pronto! O ícone do Zelô aparecerá na sua tela inicial.'
            },
            'en': {
                futureDueTitle: 'Activation day in future months',
                futureDueSub: 'When on, fixed items with a set day stay pending in future months until that day arrives.',
                menuShare: 'Share', shareTitle: 'Share Zelô', shareIntro: 'Zelô helps you organize income, expenses, investments and wealth in one place, right in your phone’s browser. Share it with anyone who also wants to take better care of their money.', shareLinkLabel: 'Link to share', btnCopyLink: 'Copy link', btnShareNow: 'Send to a contact', toastLinkCopied: 'Link copied.', shareCopyFail: 'Could not copy. Select and copy the link manually.', shareMsg: 'Meet Zelô: organize income, expenses, investments and wealth in one place.',
                menuHelp: 'Help', helpTitle: 'Help', helpSub: 'How to add Zelô to your phone’s home screen:',
                helpStep1: 'Open Zelô in your phone’s browser.',
                helpStep2: 'Tap the three dots in the browser.',
                helpStep3: 'Tap “Install and create shortcut”.',
                helpStep4: 'Tap “Create shortcut” to confirm.',
                helpDone: 'Done! The Zelô icon will appear on your home screen.'
            },
            'de': {
                futureDueTitle: 'Aktivierungstag in künftigen Monaten',
                futureDueSub: 'Wenn aktiv, bleiben feste Posten mit gesetztem Tag in künftigen Monaten ausstehend, bis der Tag erreicht ist.',
                menuShare: 'Teilen', shareTitle: 'Zelô teilen', shareIntro: 'Zelô hilft Ihnen, Einnahmen, Ausgaben, Anlagen und Vermögen an einem Ort zu organisieren, direkt im Browser Ihres Handys. Teilen Sie es mit allen, die ebenfalls besser auf ihr Geld achten möchten.', shareLinkLabel: 'Link zum Teilen', btnCopyLink: 'Link kopieren', btnShareNow: 'An einen Kontakt senden', toastLinkCopied: 'Link kopiert.', shareCopyFail: 'Kopieren nicht möglich. Link bitte manuell markieren und kopieren.', shareMsg: 'Lernen Sie Zelô kennen: Einnahmen, Ausgaben, Anlagen und Vermögen an einem Ort.',
                menuHelp: 'Hilfe', helpTitle: 'Hilfe', helpSub: 'So fügen Sie Zelô zum Startbildschirm Ihres Handys hinzu:',
                helpStep1: 'Öffnen Sie Zelô im Browser Ihres Handys.',
                helpStep2: 'Tippen Sie auf die drei Punkte im Browser.',
                helpStep3: 'Tippen Sie auf „Installieren und Verknüpfung erstellen“.',
                helpStep4: 'Tippen Sie zur Bestätigung auf „Verknüpfung erstellen“.',
                helpDone: 'Fertig! Das Zelô-Symbol erscheint auf Ihrem Startbildschirm.'
            },
            'es': {
                futureDueTitle: 'Día de activación en meses futuros',
                futureDueSub: 'Si está activado, las fijas con día definido quedan pendientes en los meses futuros hasta que llegue ese día.',
                menuShare: 'Compartir', shareTitle: 'Compartir Zelô', shareIntro: 'Zelô te ayuda a organizar ingresos, gastos, inversiones y patrimonio en un solo lugar, directamente en el navegador del móvil. Compártelo con quien también quiera cuidar mejor su dinero.', shareLinkLabel: 'Enlace para compartir', btnCopyLink: 'Copiar enlace', btnShareNow: 'Enviar a un contacto', toastLinkCopied: 'Enlace copiado.', shareCopyFail: 'No se pudo copiar. Selecciona y copia el enlace manualmente.', shareMsg: 'Conoce Zelô: organiza ingresos, gastos, inversiones y patrimonio en un solo lugar.',
                menuHelp: 'Ayuda', helpTitle: 'Ayuda', helpSub: 'Cómo añadir Zelô a la pantalla de inicio del móvil:',
                helpStep1: 'Abre Zelô en el navegador del móvil.',
                helpStep2: 'Toca los tres puntos del navegador.',
                helpStep3: 'Toca “Instalar y crear acceso directo”.',
                helpStep4: 'Toca “Crear acceso directo” para confirmar.',
                helpDone: '¡Listo! El icono de Zelô aparecerá en tu pantalla de inicio.'
            }
        };
        Object.keys(I18N_EXTRA6).forEach(function (lg) {
            Object.keys(I18N_EXTRA6[lg]).forEach(function (k) { I18N[lg][k] = I18N_EXTRA6[lg][k]; });
        });

        var I18N_EXTRA7 = {
            'pt-BR': {
                helpAndroid: 'Android (Chrome)', helpIphone: 'iPhone (Safari)',
                helpIosStep1: 'Abra o Zelô no Safari.',
                helpIosStep2: 'Toque no botão Compartilhar (o quadrado com uma seta para cima).',
                helpIosStep3: 'Role a lista e toque em “Adicionar à Tela de Início”.',
                helpIosStep4: 'Toque em “Adicionar” para confirmar.'
            },
            'en': {
                helpAndroid: 'Android (Chrome)', helpIphone: 'iPhone (Safari)',
                helpIosStep1: 'Open Zelô in Safari.',
                helpIosStep2: 'Tap the Share button (the square with an up arrow).',
                helpIosStep3: 'Scroll the list and tap “Add to Home Screen”.',
                helpIosStep4: 'Tap “Add” to confirm.'
            },
            'de': {
                helpAndroid: 'Android (Chrome)', helpIphone: 'iPhone (Safari)',
                helpIosStep1: 'Öffnen Sie Zelô in Safari.',
                helpIosStep2: 'Tippen Sie auf „Teilen“ (das Quadrat mit Pfeil nach oben).',
                helpIosStep3: 'Scrollen Sie durch die Liste und tippen Sie auf „Zum Home-Bildschirm“.',
                helpIosStep4: 'Tippen Sie zur Bestätigung auf „Hinzufügen“.'
            },
            'es': {
                helpAndroid: 'Android (Chrome)', helpIphone: 'iPhone (Safari)',
                helpIosStep1: 'Abre Zelô en Safari.',
                helpIosStep2: 'Toca el botón Compartir (el cuadrado con una flecha hacia arriba).',
                helpIosStep3: 'Desplázate por la lista y toca “Añadir a pantalla de inicio”.',
                helpIosStep4: 'Toca “Añadir” para confirmar.'
            }
        };
        Object.keys(I18N_EXTRA7).forEach(function (lg) {
            Object.keys(I18N_EXTRA7[lg]).forEach(function (k) { I18N[lg][k] = I18N_EXTRA7[lg][k]; });
        });

        var I18N_EXTRA8 = {
            'pt-BR': { goalAddBtn: 'Adicionar', goalAddTitle: 'Adicionar à meta', goalAddLbl: 'Valor a adicionar ({c})', goalAddInvalid: 'Informe um valor maior que zero.' },
            'en': { goalAddBtn: 'Add', goalAddTitle: 'Add to goal', goalAddLbl: 'Amount to add ({c})', goalAddInvalid: 'Enter an amount greater than zero.' },
            'de': { goalAddBtn: 'Hinzufügen', goalAddTitle: 'Zum Ziel hinzufügen', goalAddLbl: 'Hinzuzufügender Betrag ({c})', goalAddInvalid: 'Geben Sie einen Betrag größer als null ein.' },
            'es': { goalAddBtn: 'Añadir', goalAddTitle: 'Añadir a la meta', goalAddLbl: 'Valor a añadir ({c})', goalAddInvalid: 'Ingresa un valor mayor que cero.' }
        };
        Object.keys(I18N_EXTRA8).forEach(function (lg) {
            Object.keys(I18N_EXTRA8[lg]).forEach(function (k) { I18N[lg][k] = I18N_EXTRA8[lg][k]; });
        });

        var I18N_EXTRA9 = {
            'pt-BR': { goalHistoryBtn: 'Histórico ({n})', goalHistoryHide: 'Ocultar histórico', goalContribRemove: 'Remover este valor' },
            'en': { goalHistoryBtn: 'History ({n})', goalHistoryHide: 'Hide history', goalContribRemove: 'Remove this amount' },
            'de': { goalHistoryBtn: 'Verlauf ({n})', goalHistoryHide: 'Verlauf ausblenden', goalContribRemove: 'Diesen Betrag entfernen' },
            'es': { goalHistoryBtn: 'Historial ({n})', goalHistoryHide: 'Ocultar historial', goalContribRemove: 'Quitar este valor' }
        };
        Object.keys(I18N_EXTRA9).forEach(function (lg) {
            Object.keys(I18N_EXTRA9[lg]).forEach(function (k) { I18N[lg][k] = I18N_EXTRA9[lg][k]; });
        });

        var I18N_EXTRA10 = {
            'pt-BR': {
                diagTitle: 'Diagnóstico', diagOpenFull: 'Ver diagnóstico completo', diagCopy: 'Copiar diagnóstico',
                diagDisclaimer: 'Orientações gerais com base nos seus registros. Não substituem aconselhamento financeiro profissional.',
                diagEmpty: 'Registre receitas e despesas do mês para ver o diagnóstico.',
                dgStatusGreat: 'Ótimo', dgStatusGood: 'Bom', dgStatusFair: 'Pode melhorar', dgStatusAlert: 'Atenção',
                dgNoIncome: 'Há despesas neste mês, mas nenhuma receita registrada. Lance suas receitas para um diagnóstico mais fiel.',
                dgSaveGood: 'Você poupou {p}% da renda neste mês. Excelente ritmo!',
                dgSaveOk: 'Você poupou {p}% da renda. Está no caminho certo; tente chegar a 20%.',
                dgSaveLow: 'Sobrou apenas {p}% da renda. Reduzir gastos variáveis ajuda a chegar a pelo menos 10%.',
                dgSaveNeg: 'Você gastou {v} a mais do que recebeu neste mês. Comece revisando as maiores categorias.',
                dgTopCat: '{c} concentra {p}% dos seus gastos ({v}). Reduzir 10% aí economizaria cerca de {s} por mês.',
                dgTopCatInfo: 'Sua maior categoria de gasto é {c}, com {p}% das despesas.',
                dgSpendUp: 'Seus gastos subiram {p}% em relação ao mês anterior.',
                dgSpendDown: 'Seus gastos caíram {p}% em relação ao mês anterior. Bom sinal!',
                dgCatUp: '{c} foi a categoria que mais cresceu: {v} a mais que no mês anterior.',
                dgFixedHigh: 'Despesas fixas e parcelas consomem {p}% da renda. O ideal é manter essa fatia abaixo de 50–60%.',
                dgFixedGood: 'Despesas fixas e parcelas usam {p}% da renda, deixando boa folga no orçamento.',
                dgInstFuture: 'Ainda há {v} em parcelas a pagar nos próximos meses.',
                dgNegStreak: 'O saldo ficou negativo por {n} meses seguidos. Vale cortar gastos ou aumentar a renda para sair do vermelho.',
                dgAvgSurplus: 'Sua sobra média mensal recente é de {v}.',
                dgNoSurplus: 'Em média, não sobra dinheiro no mês. Defina um teto para os gastos variáveis.',
                dgReserveNone: 'Seu patrimônio acumulado ainda não cobre um mês de despesas. Monte aos poucos uma reserva de emergência.',
                dgReserveLow: 'Seu patrimônio cobre {n} meses de despesas. A referência comum para reserva de emergência é de 3 a 6 meses.',
                dgReserveOk: 'Seu patrimônio cobre {n} meses de despesas, dentro da faixa recomendada de 3 a 6 meses.',
                dgReserveGood: 'Seu patrimônio cobre {n} meses de despesas. Ótima reserva!',
                dgPassive: 'Seus dividendos cobrem {p}% das despesas do mês.',
                dgConcentration: '{n} gera {p}% dos seus dividendos. Diversificar reduz o risco de depender de um só ativo.',
                dgInvestHint: 'Com a sobra mensal, considere começar a investir em ativos que gerem renda.',
                dgGoalEta: 'Meta “{g}”: faltam {v}; no ritmo atual, cerca de {n} meses.',
                dgGoalNoPace: 'Meta “{g}” sem previsão de prazo: não há sobra mensal média.',
                dgGoalStalled: 'Meta “{g}” está sem aportes há mais de 2 meses.',
                dgGoalOver: 'A soma reservada nas metas passa do seu patrimônio total. Revise para não contar o mesmo dinheiro duas vezes.',
                dgPending: '{n} fixa(s) pendente(s) ainda não entraram nos totais deste mês.'
            },
            'en': {
                diagTitle: 'Diagnosis', diagOpenFull: 'View full diagnosis', diagCopy: 'Copy diagnosis',
                diagDisclaimer: 'General guidance based on your records. It does not replace professional financial advice.',
                diagEmpty: 'Record this month’s income and expenses to see the diagnosis.',
                dgStatusGreat: 'Great', dgStatusGood: 'Good', dgStatusFair: 'Could improve', dgStatusAlert: 'Attention',
                dgNoIncome: 'There are expenses this month but no income recorded. Add your income for a more accurate diagnosis.',
                dgSaveGood: 'You saved {p}% of your income this month. Excellent pace!',
                dgSaveOk: 'You saved {p}% of your income. You are on the right track; try to reach 20%.',
                dgSaveLow: 'Only {p}% of your income was left over. Cutting variable spending helps reach at least 10%.',
                dgSaveNeg: 'You spent {v} more than you earned this month. Start by reviewing your biggest categories.',
                dgTopCat: '{c} makes up {p}% of your spending ({v}). Cutting 10% there would save about {s} a month.',
                dgTopCatInfo: 'Your biggest spending category is {c}, with {p}% of expenses.',
                dgSpendUp: 'Your spending rose {p}% compared with last month.',
                dgSpendDown: 'Your spending fell {p}% compared with last month. Good sign!',
                dgCatUp: '{c} grew the most: {v} more than last month.',
                dgFixedHigh: 'Fixed expenses and installments take {p}% of your income. Ideally keep this below 50–60%.',
                dgFixedGood: 'Fixed expenses and installments use {p}% of your income, leaving comfortable room in the budget.',
                dgInstFuture: 'There are still {v} in installments to pay in the coming months.',
                dgNegStreak: 'Your balance has been negative for {n} months in a row. Cutting spending or raising income can help you get out of the red.',
                dgAvgSurplus: 'Your recent average monthly surplus is {v}.',
                dgNoSurplus: 'On average, no money is left over each month. Set a cap for variable spending.',
                dgReserveNone: 'Your accumulated wealth does not yet cover one month of expenses. Build an emergency reserve step by step.',
                dgReserveLow: 'Your wealth covers {n} months of expenses. The usual emergency reserve target is 3 to 6 months.',
                dgReserveOk: 'Your wealth covers {n} months of expenses, within the recommended 3 to 6 month range.',
                dgReserveGood: 'Your wealth covers {n} months of expenses. Great reserve!',
                dgPassive: 'Your dividends cover {p}% of this month’s expenses.',
                dgConcentration: '{n} generates {p}% of your dividends. Diversifying reduces the risk of depending on a single asset.',
                dgInvestHint: 'With your monthly surplus, consider starting to invest in income-generating assets.',
                dgGoalEta: 'Goal “{g}”: {v} to go; at the current pace, about {n} months.',
                dgGoalNoPace: 'Goal “{g}” has no timeline: there is no average monthly surplus.',
                dgGoalStalled: 'Goal “{g}” has had no contributions for over 2 months.',
                dgGoalOver: 'The total reserved across goals exceeds your total wealth. Review it so the same money is not counted twice.',
                dgPending: '{n} pending fixed item(s) are not yet counted in this month’s totals.'
            },
            'de': {
                diagTitle: 'Diagnose', diagOpenFull: 'Vollständige Diagnose ansehen', diagCopy: 'Diagnose kopieren',
                diagDisclaimer: 'Allgemeine Hinweise auf Basis Ihrer Einträge. Sie ersetzen keine professionelle Finanzberatung.',
                diagEmpty: 'Erfassen Sie Einnahmen und Ausgaben des Monats, um die Diagnose zu sehen.',
                dgStatusGreat: 'Sehr gut', dgStatusGood: 'Gut', dgStatusFair: 'Verbesserbar', dgStatusAlert: 'Achtung',
                dgNoIncome: 'In diesem Monat gibt es Ausgaben, aber keine erfassten Einnahmen. Tragen Sie Ihre Einnahmen für eine genauere Diagnose ein.',
                dgSaveGood: 'Sie haben in diesem Monat {p}% Ihres Einkommens gespart. Ausgezeichnetes Tempo!',
                dgSaveOk: 'Sie haben {p}% Ihres Einkommens gespart. Sie sind auf dem richtigen Weg; versuchen Sie, 20% zu erreichen.',
                dgSaveLow: 'Es blieben nur {p}% des Einkommens übrig. Weniger variable Ausgaben helfen, mindestens 10% zu erreichen.',
                dgSaveNeg: 'Sie haben in diesem Monat {v} mehr ausgegeben als eingenommen. Prüfen Sie zuerst die größten Kategorien.',
                dgTopCat: '{c} macht {p}% Ihrer Ausgaben aus ({v}). 10% weniger würden etwa {s} pro Monat sparen.',
                dgTopCatInfo: 'Ihre größte Ausgabenkategorie ist {c} mit {p}% der Ausgaben.',
                dgSpendUp: 'Ihre Ausgaben sind im Vergleich zum Vormonat um {p}% gestiegen.',
                dgSpendDown: 'Ihre Ausgaben sind im Vergleich zum Vormonat um {p}% gesunken. Gutes Zeichen!',
                dgCatUp: '{c} ist am stärksten gewachsen: {v} mehr als im Vormonat.',
                dgFixedHigh: 'Feste Ausgaben und Raten beanspruchen {p}% des Einkommens. Ideal sind unter 50–60%.',
                dgFixedGood: 'Feste Ausgaben und Raten nehmen {p}% des Einkommens ein und lassen viel Spielraum im Budget.',
                dgInstFuture: 'In den kommenden Monaten sind noch {v} an Raten zu zahlen.',
                dgNegStreak: 'Der Saldo war {n} Monate in Folge negativ. Weniger Ausgaben oder mehr Einkommen helfen, aus den roten Zahlen zu kommen.',
                dgAvgSurplus: 'Ihr durchschnittlicher monatlicher Überschuss beträgt zuletzt {v}.',
                dgNoSurplus: 'Im Durchschnitt bleibt monatlich kein Geld übrig. Legen Sie eine Obergrenze für variable Ausgaben fest.',
                dgReserveNone: 'Ihr angesammeltes Vermögen deckt noch keinen Monat an Ausgaben. Bauen Sie Schritt für Schritt eine Notreserve auf.',
                dgReserveLow: 'Ihr Vermögen deckt {n} Monate an Ausgaben. Üblich für eine Notreserve sind 3 bis 6 Monate.',
                dgReserveOk: 'Ihr Vermögen deckt {n} Monate an Ausgaben, im empfohlenen Bereich von 3 bis 6 Monaten.',
                dgReserveGood: 'Ihr Vermögen deckt {n} Monate an Ausgaben. Starke Reserve!',
                dgPassive: 'Ihre Dividenden decken {p}% der Ausgaben dieses Monats.',
                dgConcentration: '{n} erzeugt {p}% Ihrer Dividenden. Diversifizieren verringert das Risiko, von einem einzigen Wert abzuhängen.',
                dgInvestHint: 'Mit Ihrem monatlichen Überschuss könnten Sie anfangen, in ertragsbringende Werte zu investieren.',
                dgGoalEta: 'Ziel „{g}“: {v} fehlen; im aktuellen Tempo etwa {n} Monate.',
                dgGoalNoPace: 'Ziel „{g}“ ohne Zeitprognose: Es gibt keinen durchschnittlichen Monatsüberschuss.',
                dgGoalStalled: 'Ziel „{g}“ hat seit über 2 Monaten keine Einzahlungen erhalten.',
                dgGoalOver: 'Die in den Zielen reservierte Summe übersteigt Ihr Gesamtvermögen. Prüfen Sie, damit dasselbe Geld nicht doppelt zählt.',
                dgPending: '{n} ausstehende feste Posten sind in den Summen dieses Monats noch nicht enthalten.'
            },
            'es': {
                diagTitle: 'Diagnóstico', diagOpenFull: 'Ver diagnóstico completo', diagCopy: 'Copiar diagnóstico',
                diagDisclaimer: 'Orientaciones generales basadas en tus registros. No sustituyen el asesoramiento financiero profesional.',
                diagEmpty: 'Registra los ingresos y gastos del mes para ver el diagnóstico.',
                dgStatusGreat: 'Excelente', dgStatusGood: 'Bueno', dgStatusFair: 'Mejorable', dgStatusAlert: 'Atención',
                dgNoIncome: 'Hay gastos este mes, pero ningún ingreso registrado. Anota tus ingresos para un diagnóstico más fiel.',
                dgSaveGood: 'Ahorraste el {p}% de tus ingresos este mes. ¡Excelente ritmo!',
                dgSaveOk: 'Ahorraste el {p}% de tus ingresos. Vas por buen camino; intenta llegar al 20%.',
                dgSaveLow: 'Solo sobró el {p}% de los ingresos. Reducir gastos variables ayuda a llegar al menos al 10%.',
                dgSaveNeg: 'Gastaste {v} más de lo que ganaste este mes. Empieza revisando las categorías más grandes.',
                dgTopCat: '{c} concentra el {p}% de tus gastos ({v}). Reducir un 10% ahí ahorraría unos {s} al mes.',
                dgTopCatInfo: 'Tu mayor categoría de gasto es {c}, con el {p}% de los gastos.',
                dgSpendUp: 'Tus gastos subieron un {p}% respecto al mes anterior.',
                dgSpendDown: 'Tus gastos bajaron un {p}% respecto al mes anterior. ¡Buena señal!',
                dgCatUp: '{c} fue la categoría que más creció: {v} más que el mes anterior.',
                dgFixedHigh: 'Los gastos fijos y las cuotas consumen el {p}% de los ingresos. Lo ideal es mantenerlos por debajo del 50–60%.',
                dgFixedGood: 'Los gastos fijos y las cuotas usan el {p}% de los ingresos, dejando buen margen en el presupuesto.',
                dgInstFuture: 'Aún hay {v} en cuotas por pagar en los próximos meses.',
                dgNegStreak: 'El saldo fue negativo durante {n} meses seguidos. Recortar gastos o aumentar ingresos ayuda a salir del rojo.',
                dgAvgSurplus: 'Tu excedente mensual promedio reciente es de {v}.',
                dgNoSurplus: 'En promedio, no sobra dinero cada mes. Define un tope para los gastos variables.',
                dgReserveNone: 'Tu patrimonio acumulado aún no cubre un mes de gastos. Construye poco a poco un fondo de emergencia.',
                dgReserveLow: 'Tu patrimonio cubre {n} meses de gastos. La referencia habitual para un fondo de emergencia es de 3 a 6 meses.',
                dgReserveOk: 'Tu patrimonio cubre {n} meses de gastos, dentro del rango recomendado de 3 a 6 meses.',
                dgReserveGood: 'Tu patrimonio cubre {n} meses de gastos. ¡Excelente reserva!',
                dgPassive: 'Tus dividendos cubren el {p}% de los gastos del mes.',
                dgConcentration: '{n} genera el {p}% de tus dividendos. Diversificar reduce el riesgo de depender de un solo activo.',
                dgInvestHint: 'Con tu excedente mensual, considera empezar a invertir en activos que generen renta.',
                dgGoalEta: 'Meta “{g}”: faltan {v}; al ritmo actual, unos {n} meses.',
                dgGoalNoPace: 'Meta “{g}” sin plazo estimado: no hay excedente mensual promedio.',
                dgGoalStalled: 'La meta “{g}” lleva más de 2 meses sin aportes.',
                dgGoalOver: 'La suma reservada en las metas supera tu patrimonio total. Revísala para no contar el mismo dinero dos veces.',
                dgPending: '{n} fija(s) pendiente(s) aún no entran en los totales de este mes.'
            }
        };
        Object.keys(I18N_EXTRA10).forEach(function (lg) {
            Object.keys(I18N_EXTRA10[lg]).forEach(function (k) { I18N[lg][k] = I18N_EXTRA10[lg][k]; });
        });

        var I18N_EXTRA11 = {
            'pt-BR': { allocCenterMany: '{n} cotas', allocCenterOne: '{n} cota' },
            'en': { allocCenterMany: '{n} shares', allocCenterOne: '{n} share' },
            'de': { allocCenterMany: '{n} Anteile', allocCenterOne: '{n} Anteil' },
            'es': { allocCenterMany: '{n} unid.', allocCenterOne: '{n} unid.' }
        };
        Object.keys(I18N_EXTRA11).forEach(function (lg) {
            Object.keys(I18N_EXTRA11[lg]).forEach(function (k) { I18N[lg][k] = I18N_EXTRA11[lg][k]; });
        });

        var I18N_EXTRA12 = {
            "pt-BR": {
                        "faqSecNav": "Navegação e Organização Mensal",
                        "faqSecExp": "Despesas e Lançamento Rápido",
                        "faqSecInv": "Receitas e Investimentos",
                        "faqSecWealth": "Patrimônio, Metas, Relatório e Diagnóstico",
                        "faqSecSec": "Privacidade, Segurança, Backup e Configurações",
                        "faqSecInstall": "Instalar no celular",
                        "faqQ1": "Como navegar entre as telas e trocar o mês?",
                        "faqA1": "Na barra inferior você acessa as 5 áreas do aplicativo: Investir, Despesas, Geral, Receitas e Patrimônio (você também pode arrastar a tela para os lados no celular). Na aba Geral, use as setas < e > ou toque no mês/ano (ex.: 12/2026) para escolher outro mês rapidamente.",
                        "faqQ2": "O que aparece na aba Geral?",
                        "faqA2": "Ela reúne o saldo do mês (receitas menos despesas), um resumo das receitas e despesas, os gastos divididos por categoria (com gráfico e barras), as últimas movimentações e um diagnóstico rápido do mês.",
                        "faqQ3": "Como registrar vários gastos de uma vez no Lançamento Rápido?",
                        "faqA3": "Separe cada item com ponto e vírgula (;). Por exemplo: Mercado 120,50; Uber 18,90; Café 9,00. Ao digitar, uma prévia logo abaixo mostra como o aplicativo entendeu cada item antes de salvar.",
                        "faqQ4": "Como lançar compras parceladas?",
                        "faqA4": "Você pode escrever 12x ou 1/12 na mensagem (ex.: TV 1200 12x) ou preencher o campo Parcelas antes de registrar. O aplicativo divide o valor e distribui as parcelas nos meses seguintes.",
                        "faqQ5": "Como registrar compra de cotas de investimento direto na aba Despesas?",
                        "faqA5": "Digite o código do ativo, o valor da cota e a quantidade (ex.: MXRF11 10,20 5). O aplicativo registra o gasto na categoria de investimentos e soma automaticamente as cotas compradas ao seu ativo.",
                        "faqQ6": "O que significa “Despesa Fixa / Recorrente”, “Dia de ativação” e “Pendente”?",
                        "faqA6": "Ao marcar um item como recorrente, ele se repete nos próximos meses. Se você informar um dia de ativação (ex.: dia 5, ou 30/31 para o último dia do mês), ele só entra na conta do mês a partir daquele dia — ficando como Pendente antes disso (e você também pode alternar manualmente entre Contabilizada e Pendente no próprio item).",
                        "faqQ7": "Preciso cadastrar meus dividendos manualmente na aba Receitas?",
                        "faqA7": "Não. Os dividendos calculados a partir das suas cotas e do dividendo por cota na aba Investir entram automaticamente na soma das receitas do mês.",
                        "faqQ8": "Qual a diferença entre “Cotas Iniciais” e “Cotas Compradas”?",
                        "faqA8": "Cotas Iniciais representam o que você já possuía ao cadastrar o ativo (inclusive em lote na Carteira Inicial de Cotas, como MXRF11 100 0,10; HGLG11 15 1,10), enquanto Cotas Compradas somam novas aquisições feitas pelos lançamentos. O total de cotas multiplica pelo dividendo por cota para mostrar o rendimento mensal e a projeção anual (12 meses).",
                        "faqQ9": "Como funciona o cartão de Alocação da Carteira?",
                        "faqA9": "Quando há ativos cadastrados, ele mostra a participação de cada ativo Por Cotas ou Por Renda (dividendos), destacando visualmente a fatia de cada um e alertando se um único ativo concentra mais de 50%.",
                        "faqQ10": "Como é calculado o “Saldo Total Acumulado” na aba Patrimônio?",
                        "faqA10": "Ele soma o Saldo Inicial da carteira ao resultado acumulado (saldo mensal de receitas menos despesas) ao longo dos meses. Na mesma aba, você pode ver gráficos e resumos por período (Último Mês, Trimestre, Semestre, Ano e Últimos Anos).",
                        "faqQ11": "Como funcionam as “Metas e Objetivos”?",
                        "faqA11": "Você cria um objetivo com nome, valor alvo e valor já reservado, pode marcar uma meta como Principal e adicionar aportes com registro de data. Com base na sua média de sobra mensal, o aplicativo estima em quantos meses a meta pode ser concluída e avisa se o total reservado nas metas passar do patrimônio acumulado.",
                        "faqQ12": "Qual a diferença entre “Relatório do Mês” e “Diagnóstico”?",
                        "faqA12": "No menu dos três pontinhos (⋮), o Relatório do Mês resume o que entrou, o que saiu, a taxa de economia, a categoria com maior gasto e o comparativo com o mês anterior, com opção de copiar o texto. Já o Diagnóstico (na aba Geral) aponta observações e alertas sobre seus hábitos financeiros, reserva, metas e concentrações com base nos seus registros.",
                        "faqQ13": "Como esconder os valores na tela?",
                        "faqA13": "Toque no botão de olho no canto superior esquerdo para ativar ou desativar o modo discreto, que oculta os valores exibidos na tela.",
                        "faqQ14": "Como proteger o aplicativo com PIN ou biometria?",
                        "faqA14": "Abra o menu (⋮) → Configurações → Bloqueio do app para ativar um PIN de 4 a 6 números (e, se o aparelho e o navegador forem compatíveis em conexão segura, ativar também a biometria). Dica: guarde um backup antes de ativar, pois não há recuperação caso esqueça o PIN.",
                        "faqQ15": "Como salvar, exportar ou restaurar meus dados?",
                        "faqA15": "No menu (⋮), você pode Exportar Excel (.xlsx) com o resumo do mês e a carteira, Exportar Backup (.json) para guardar seus dados em arquivo e Restaurar Backup (.json) para carregar um backup salvo anteriormente.",
                        "faqQ16": "Posso mudar o idioma e o símbolo da moeda?",
                        "faqA16": "Sim. Em Configurações, é possível alterar o idioma (Português, Inglês, Alemão e Espanhol) e o símbolo monetário (como R$, $, €, entre outros).",
                        "faqInstallQ": "Como colocar o Zelô na tela inicial do celular?"
            },
            "en": {
                        "faqSecNav": "Navigation and Monthly Organization",
                        "faqSecExp": "Expenses and Quick Entry",
                        "faqSecInv": "Income and Investments",
                        "faqSecWealth": "Wealth, Goals, Report and Diagnosis",
                        "faqSecSec": "Privacy, Security, Backup and Settings",
                        "faqSecInstall": "Install on your phone",
                        "faqQ1": "How do I move between screens and change the month?",
                        "faqA1": "The bottom bar gives you access to the 5 areas of the app: Invest, Expenses, Overview, Income and Wealth (on a phone you can also drag the screen sideways). On the Overview tab, use the < and > arrows or tap the month/year (e.g. 12/2026) to quickly pick another month.",
                        "faqQ2": "What appears on the Overview tab?",
                        "faqA2": "It brings together the month’s balance (income minus expenses), a summary of income and expenses, spending split by category (with a chart and bars), the latest activity and a quick diagnosis of the month.",
                        "faqQ3": "How do I record several expenses at once in Quick Entry?",
                        "faqA3": "Separate each item with a semicolon (;). For example: Groceries 120.50; Uber 18.90; Coffee 9.00. As you type, a preview below shows how the app understood each item before saving.",
                        "faqQ4": "How do I record installment purchases?",
                        "faqA4": "You can write 12x or 1/12 in the message (e.g. TV 1200 12x) or fill in the Installments field before saving. The app splits the amount and spreads the installments over the following months.",
                        "faqQ5": "How do I record a purchase of investment shares directly in the Expenses tab?",
                        "faqA5": "Type the asset code, the share price and the quantity (e.g. MXRF11 10.20 5). The app records the spending in the investments category and automatically adds the purchased shares to your asset.",
                        "faqQ6": "What do “Fixed / Recurring Expense”, “Activation day” and “Pending” mean?",
                        "faqA6": "When you mark an item as recurring, it repeats in the following months. If you set an activation day (e.g. day 5, or 30/31 for the last day of the month), it only enters the month’s totals from that day on — staying Pending before then (you can also switch manually between Counted and Pending on the item itself).",
                        "faqQ7": "Do I need to enter my dividends manually in the Income tab?",
                        "faqA7": "No. Dividends calculated from your shares and the dividend per share in the Invest tab are automatically added to the month’s income.",
                        "faqQ8": "What is the difference between “Initial Shares” and “Purchased Shares”?",
                        "faqA8": "Initial Shares are what you already owned when you registered the asset (including in bulk in the Initial Share Portfolio, such as MXRF11 100 0.10; HGLG11 15 1.10), while Purchased Shares add new acquisitions made through entries. Total shares multiplied by the dividend per share give the monthly yield and the annual projection (12 months).",
                        "faqQ9": "How does the Portfolio Allocation card work?",
                        "faqA9": "When assets are registered, it shows each asset’s share By Shares or By Income (dividends), visually highlighting each slice and warning if a single asset holds more than 50%.",
                        "faqQ10": "How is the “Total Accumulated Wealth” in the Wealth tab calculated?",
                        "faqA10": "It adds the portfolio’s Initial Balance to the accumulated result (monthly balance of income minus expenses) over the months. In the same tab you can see charts and summaries by period (Last Month, Quarter, 6 Months, Year and All Years).",
                        "faqQ11": "How do “Goals & Objectives” work?",
                        "faqA11": "You create an objective with a name, a target amount and the amount already set aside, can mark one goal as Main and add contributions that are recorded with the date. Based on your average monthly surplus, the app estimates in how many months the goal can be completed and warns you if the total reserved across goals exceeds your accumulated wealth.",
                        "faqQ12": "What is the difference between “Monthly Report” and “Diagnosis”?",
                        "faqA12": "In the three-dot menu (⋮), the Monthly Report summarizes what came in, what went out, the savings rate, the biggest spending category and the comparison with the previous month, with an option to copy the text. The Diagnosis (on the Overview tab) points out observations and alerts about your financial habits, reserve, goals and concentrations based on your records.",
                        "faqQ13": "How do I hide the values on screen?",
                        "faqA13": "Tap the eye button in the top left corner to turn discreet mode on or off, which hides the values shown on screen.",
                        "faqQ14": "How do I protect the app with a PIN or biometrics?",
                        "faqA14": "Open the menu (⋮) → Settings → App lock to set a 4 to 6 digit PIN (and, if your device and browser are compatible on a secure connection, also enable biometrics). Tip: keep a backup before turning it on, since there is no recovery if you forget the PIN.",
                        "faqQ15": "How do I save, export or restore my data?",
                        "faqA15": "In the menu (⋮), you can Export Excel (.xlsx) with the month summary and portfolio, Export Backup (.json) to keep your data in a file and Restore Backup (.json) to load a previously saved backup.",
                        "faqQ16": "Can I change the language and the currency symbol?",
                        "faqA16": "Yes. In Settings you can change the language (Portuguese, English, German and Spanish) and the currency symbol (such as R$, $, €, among others).",
                        "faqInstallQ": "How do I add Zelô to my phone’s home screen?"
            },
            "de": {
                        "faqSecNav": "Navigation und Monatsübersicht",
                        "faqSecExp": "Ausgaben und Schnelleingabe",
                        "faqSecInv": "Einnahmen und Anlagen",
                        "faqSecWealth": "Vermögen, Ziele, Bericht und Diagnose",
                        "faqSecSec": "Datenschutz, Sicherheit, Backup und Einstellungen",
                        "faqSecInstall": "Auf dem Handy installieren",
                        "faqQ1": "Wie wechsle ich zwischen den Bildschirmen und ändere den Monat?",
                        "faqA1": "In der unteren Leiste erreichen Sie die 5 Bereiche der App: Investieren, Ausgaben, Übersicht, Einnahmen und Vermögen (auf dem Handy können Sie den Bildschirm auch zur Seite ziehen). In der Übersicht wählen Sie mit den Pfeilen < und > oder per Tipp auf Monat/Jahr (z. B. 12/2026) schnell einen anderen Monat.",
                        "faqQ2": "Was zeigt die Übersicht?",
                        "faqA2": "Sie vereint den Monatssaldo (Einnahmen minus Ausgaben), eine Zusammenfassung von Einnahmen und Ausgaben, die Ausgaben nach Kategorie (mit Diagramm und Balken), die letzten Buchungen und eine schnelle Diagnose des Monats.",
                        "faqQ3": "Wie erfasse ich mehrere Ausgaben auf einmal in der Schnelleingabe?",
                        "faqA3": "Trennen Sie jeden Eintrag mit einem Semikolon (;). Zum Beispiel: Supermarkt 120,50; Uber 18,90; Kaffee 9,00. Beim Tippen zeigt eine Vorschau darunter, wie die App jeden Eintrag verstanden hat, bevor Sie speichern.",
                        "faqQ4": "Wie erfasse ich Ratenkäufe?",
                        "faqA4": "Sie können 12x oder 1/12 in die Nachricht schreiben (z. B. TV 1200 12x) oder das Feld Raten vor dem Speichern ausfüllen. Die App teilt den Betrag auf und verteilt die Raten auf die folgenden Monate.",
                        "faqQ5": "Wie erfasse ich den Kauf von Anteilen direkt im Tab Ausgaben?",
                        "faqA5": "Geben Sie das Kürzel des Werts, den Anteilspreis und die Menge ein (z. B. MXRF11 10,20 5). Die App erfasst die Ausgabe in der Kategorie Anlagen und fügt die gekauften Anteile automatisch Ihrem Wert hinzu.",
                        "faqQ6": "Was bedeuten „Fixe / Wiederkehrende Ausgabe“, „Aktivierungstag“ und „Ausstehend“?",
                        "faqA6": "Wenn Sie einen Eintrag als wiederkehrend markieren, wiederholt er sich in den Folgemonaten. Geben Sie einen Aktivierungstag an (z. B. Tag 5 oder 30/31 für den letzten Tag des Monats), fließt er erst ab diesem Tag in die Monatssummen ein — davor bleibt er Ausstehend (Sie können am Eintrag auch manuell zwischen Gezählt und Ausstehend wechseln).",
                        "faqQ7": "Muss ich meine Dividenden manuell im Tab Einnahmen eintragen?",
                        "faqA7": "Nein. Dividenden, die sich aus Ihren Anteilen und der Dividende pro Anteil im Tab Investieren ergeben, fließen automatisch in die Einnahmen des Monats ein.",
                        "faqQ8": "Was ist der Unterschied zwischen „Anfangsanteilen“ und „Gekauften Anteilen“?",
                        "faqA8": "Anfangsanteile sind das, was Sie beim Erfassen des Werts bereits besaßen (auch gesammelt im Anfangsbestand an Anteilen, z. B. MXRF11 100 0,10; HGLG11 15 1,10), während Gekaufte Anteile neue Käufe über Buchungen hinzufügen. Die Gesamtanteile mal Dividende pro Anteil ergeben den Monatsertrag und die Jahresprognose (12 Monate).",
                        "faqQ9": "Wie funktioniert die Karte Portfolio-Verteilung?",
                        "faqA9": "Sind Werte erfasst, zeigt sie den Anteil jedes Werts Nach Anteilen oder Nach Ertrag (Dividenden), hebt jede Scheibe visuell hervor und warnt, wenn ein einzelner Wert mehr als 50% ausmacht.",
                        "faqQ10": "Wie wird das „Gesamte angesammelte Vermögen“ im Tab Vermögen berechnet?",
                        "faqA10": "Es addiert den Anfangssaldo des Portfolios zum angesammelten Ergebnis (Monatssaldo aus Einnahmen minus Ausgaben) über die Monate. Im selben Tab sehen Sie Diagramme und Zusammenfassungen nach Zeitraum (Letzter Monat, Quartal, Halbjahr, Jahr und Alle Jahre).",
                        "faqQ11": "Wie funktionieren „Ziele & Vorhaben“?",
                        "faqA11": "Sie legen ein Ziel mit Name, Zielbetrag und bereits reserviertem Betrag an, können ein Ziel als Hauptziel markieren und Einzahlungen mit Datum hinzufügen. Anhand Ihres durchschnittlichen Monatsüberschusses schätzt die App, in wie vielen Monaten das Ziel erreicht werden kann, und warnt, wenn die in den Zielen reservierte Summe Ihr angesammeltes Vermögen übersteigt.",
                        "faqQ12": "Was ist der Unterschied zwischen „Monatsbericht“ und „Diagnose“?",
                        "faqA12": "Im Menü mit den drei Punkten (⋮) fasst der Monatsbericht zusammen, was hereingekommen und ausgegeben wurde, die Sparquote, die größte Ausgabenkategorie und den Vergleich mit dem Vormonat, mit der Option, den Text zu kopieren. Die Diagnose (in der Übersicht) weist auf Beobachtungen und Warnungen zu Ihren Finanzgewohnheiten, Reserve, Zielen und Konzentrationen hin, basierend auf Ihren Einträgen.",
                        "faqQ13": "Wie blende ich die Werte auf dem Bildschirm aus?",
                        "faqA13": "Tippen Sie auf das Augen-Symbol oben links, um den diskreten Modus ein- oder auszuschalten, der die angezeigten Werte verbirgt.",
                        "faqQ14": "Wie schütze ich die App mit PIN oder Biometrie?",
                        "faqA14": "Öffnen Sie das Menü (⋮) → Einstellungen → App-Sperre, um eine 4- bis 6-stellige PIN festzulegen (und, wenn Gerät und Browser bei sicherer Verbindung kompatibel sind, auch die Biometrie zu aktivieren). Tipp: Erstellen Sie vorher ein Backup, da es bei vergessener PIN keine Wiederherstellung gibt.",
                        "faqQ15": "Wie speichere, exportiere oder stelle ich meine Daten wieder her?",
                        "faqA15": "Im Menü (⋮) können Sie Excel exportieren (.xlsx) mit Monatsübersicht und Portfolio, Backup exportieren (.json), um Ihre Daten in einer Datei zu sichern, und Backup wiederherstellen (.json), um ein früheres Backup zu laden.",
                        "faqQ16": "Kann ich Sprache und Währungssymbol ändern?",
                        "faqA16": "Ja. In den Einstellungen können Sie die Sprache (Portugiesisch, Englisch, Deutsch und Spanisch) und das Währungssymbol (wie R$, $, € und andere) ändern.",
                        "faqInstallQ": "Wie füge ich Zelô zum Startbildschirm meines Handys hinzu?"
            },
            "es": {
                        "faqSecNav": "Navegación y Organización Mensual",
                        "faqSecExp": "Gastos y Registro Rápido",
                        "faqSecInv": "Ingresos e Inversiones",
                        "faqSecWealth": "Patrimonio, Metas, Informe y Diagnóstico",
                        "faqSecSec": "Privacidad, Seguridad, Copia y Configuración",
                        "faqSecInstall": "Instalar en el móvil",
                        "faqQ1": "¿Cómo navegar entre las pantallas y cambiar de mes?",
                        "faqA1": "En la barra inferior accedes a las 5 áreas de la app: Invertir, Gastos, General, Ingresos y Patrimonio (en el móvil también puedes arrastrar la pantalla hacia los lados). En la pestaña General, usa las flechas < y > o toca el mes/año (ej.: 12/2026) para elegir otro mes rápidamente.",
                        "faqQ2": "¿Qué aparece en la pestaña General?",
                        "faqA2": "Reúne el saldo del mes (ingresos menos gastos), un resumen de ingresos y gastos, los gastos divididos por categoría (con gráfico y barras), los últimos movimientos y un diagnóstico rápido del mes.",
                        "faqQ3": "¿Cómo registrar varios gastos a la vez en el Registro Rápido?",
                        "faqA3": "Separa cada elemento con punto y coma (;). Por ejemplo: Mercado 120,50; Uber 18,90; Café 9,00. Al escribir, una vista previa debajo muestra cómo entendió la app cada elemento antes de guardar.",
                        "faqQ4": "¿Cómo registrar compras en cuotas?",
                        "faqA4": "Puedes escribir 12x o 1/12 en el mensaje (ej.: TV 1200 12x) o rellenar el campo Cuotas antes de registrar. La app divide el valor y distribuye las cuotas en los meses siguientes.",
                        "faqQ5": "¿Cómo registrar la compra de activos de inversión directamente en la pestaña Gastos?",
                        "faqA5": "Escribe el código del activo, el precio por unidad y la cantidad (ej.: MXRF11 10,20 5). La app registra el gasto en la categoría de inversiones y suma automáticamente las unidades compradas a tu activo.",
                        "faqQ6": "¿Qué significan «Gasto Fijo / Recurrente», «Día de activación» y «Pendiente»?",
                        "faqA6": "Al marcar un elemento como recurrente, se repite en los meses siguientes. Si indicas un día de activación (ej.: día 5, o 30/31 para el último día del mes), solo entra en los totales del mes a partir de ese día — quedando Pendiente antes (y también puedes alternar manualmente entre Contabilizada y Pendiente en el propio elemento).",
                        "faqQ7": "¿Debo registrar mis dividendos manualmente en la pestaña Ingresos?",
                        "faqA7": "No. Los dividendos calculados a partir de tus unidades y del dividendo por unidad en la pestaña Invertir entran automáticamente en la suma de ingresos del mes.",
                        "faqQ8": "¿Cuál es la diferencia entre «Cantidad Inicial» y «Cantidad Comprada»?",
                        "faqA8": "La Cantidad Inicial representa lo que ya poseías al registrar el activo (incluso en lote en la Cartera Inicial de Activos, como MXRF11 100 0,10; HGLG11 15 1,10), mientras que la Cantidad Comprada suma nuevas adquisiciones hechas mediante registros. El total de unidades multiplicado por el dividendo por unidad muestra el rendimiento mensual y la proyección anual (12 meses).",
                        "faqQ9": "¿Cómo funciona la tarjeta de Distribución de la Cartera?",
                        "faqA9": "Cuando hay activos registrados, muestra la participación de cada activo Por Unidades o Por Renta (dividendos), destacando visualmente la porción de cada uno y avisando si un solo activo concentra más del 50%.",
                        "faqQ10": "¿Cómo se calcula el «Saldo Total Acumulado» en la pestaña Patrimonio?",
                        "faqA10": "Suma el Saldo Inicial de la cartera al resultado acumulado (saldo mensual de ingresos menos gastos) a lo largo de los meses. En la misma pestaña puedes ver gráficos y resúmenes por período (Último Mes, Trimestre, Semestre, Año y Últimos Años).",
                        "faqQ11": "¿Cómo funcionan las «Metas y Objetivos»?",
                        "faqA11": "Creas un objetivo con nombre, valor meta y valor ya reservado, puedes marcar una meta como Principal y añadir aportes con registro de fecha. Según tu excedente mensual promedio, la app estima en cuántos meses se puede completar la meta y avisa si el total reservado en las metas supera el patrimonio acumulado.",
                        "faqQ12": "¿Cuál es la diferencia entre «Informe del Mes» y «Diagnóstico»?",
                        "faqA12": "En el menú de los tres puntos (⋮), el Informe del Mes resume lo que entró, lo que salió, la tasa de ahorro, la categoría con mayor gasto y la comparación con el mes anterior, con opción de copiar el texto. El Diagnóstico (en la pestaña General) señala observaciones y alertas sobre tus hábitos financieros, reserva, metas y concentraciones según tus registros.",
                        "faqQ13": "¿Cómo ocultar los valores en la pantalla?",
                        "faqA13": "Toca el botón del ojo en la esquina superior izquierda para activar o desactivar el modo discreto, que oculta los valores mostrados en pantalla.",
                        "faqQ14": "¿Cómo proteger la app con PIN o biometría?",
                        "faqA14": "Abre el menú (⋮) → Configuración → Bloqueo de la app para activar un PIN de 4 a 6 números (y, si el dispositivo y el navegador son compatibles en conexión segura, activar también la biometría). Consejo: guarda una copia antes de activarlo, ya que no hay recuperación si olvidas el PIN.",
                        "faqQ15": "¿Cómo guardar, exportar o restaurar mis datos?",
                        "faqA15": "En el menú (⋮) puedes Exportar Excel (.xlsx) con el resumen del mes y la cartera, Exportar Respaldo (.json) para guardar tus datos en un archivo y Restaurar Respaldo (.json) para cargar un respaldo guardado antes.",
                        "faqQ16": "¿Puedo cambiar el idioma y el símbolo de la moneda?",
                        "faqA16": "Sí. En Configuración puedes cambiar el idioma (Portugués, Inglés, Alemán y Español) y el símbolo monetario (como R$, $, €, entre otros).",
                        "faqInstallQ": "¿Cómo añadir Zelô a la pantalla de inicio del móvil?"
            }
};
        Object.keys(I18N_EXTRA12).forEach(function (lg) {
            Object.keys(I18N_EXTRA12[lg]).forEach(function (k) { I18N[lg][k] = I18N_EXTRA12[lg][k]; });
        });

        var I18N_EXTRA13 = {
            'pt-BR': { menuTips: 'Gorjetas' },
            'en': { menuTips: 'Tips' },
            'de': { menuTips: 'Trinkgeld' },
            'es': { menuTips: 'Propinas' }
        };
        Object.keys(I18N_EXTRA13).forEach(function (lg) {
            Object.keys(I18N_EXTRA13[lg]).forEach(function (k) { I18N[lg][k] = I18N_EXTRA13[lg][k]; });
        });

        var I18N_EXTRA14 = {
            'pt-BR': { themeAuto: 'Autom\u00e1tico', themeLight: 'Claro', themeDark: 'Escuro', themeAutoLong: 'Autom\u00e1tico (segue o celular)', menuThemePrefix: 'Tema:', settingsAppearance: 'Apar\u00eancia', settingsData: 'Dados', settingsRisk: 'Zona de risco', modalBackup: 'Backup', modalBio: 'Biometria', modalReport: 'Relat\u00f3rio', modalEditItem: 'Editar Item', modalClearAll: 'Limpar Todos os Dados', modalEmbedExport: 'Salvar ou Copiar Arquivo', modalPin: 'PIN', ariaBackspace: 'Apagar', pickerMonthYearTitle: 'Escolher m\u00eas (01-12) e ano', catSalary: 'Sal\u00e1rio', catFreelance: 'Freelance', catExtra: 'Extra', catOthers: 'Outros' },
            'en': { themeAuto: 'Automatic', themeLight: 'Light', themeDark: 'Dark', themeAutoLong: 'Automatic (follows your phone)', menuThemePrefix: 'Theme:', settingsAppearance: 'Appearance', settingsData: 'Data', settingsRisk: 'Danger zone', modalBackup: 'Backup', modalBio: 'Biometrics', modalReport: 'Report', modalEditItem: 'Edit item', modalClearAll: 'Clear all data', modalEmbedExport: 'Save or copy file', modalPin: 'PIN', ariaBackspace: 'Delete', pickerMonthYearTitle: 'Choose month (01-12) and year', catSalary: 'Salary', catFreelance: 'Freelance', catExtra: 'Extra income', catOthers: 'Other' },
            'de': { themeAuto: 'Automatisch', themeLight: 'Hell', themeDark: 'Dunkel', themeAutoLong: 'Automatisch (folgt dem Handy)', menuThemePrefix: 'Design:', settingsAppearance: 'Darstellung', settingsData: 'Daten', settingsRisk: 'Gefahrenbereich', modalBackup: 'Backup', modalBio: 'Biometrie', modalReport: 'Bericht', modalEditItem: 'Eintrag bearbeiten', modalClearAll: 'Alle Daten l\u00f6schen', modalEmbedExport: 'Datei speichern oder kopieren', modalPin: 'PIN', ariaBackspace: 'L\u00f6schen', pickerMonthYearTitle: 'Monat (01-12) und Jahr w\u00e4hlen', catSalary: 'Gehalt', catFreelance: 'Freiberuflich', catExtra: 'Nebeneinkommen', catOthers: 'Sonstiges' },
            'es': { themeAuto: 'Autom\u00e1tico', themeLight: 'Claro', themeDark: 'Oscuro', themeAutoLong: 'Autom\u00e1tico (sigue el m\u00f3vil)', menuThemePrefix: 'Tema:', settingsAppearance: 'Apariencia', settingsData: 'Datos', settingsRisk: 'Zona de riesgo', modalBackup: 'Copia de seguridad', modalBio: 'Biometr\u00eda', modalReport: 'Informe', modalEditItem: 'Editar elemento', modalClearAll: 'Borrar todos los datos', modalEmbedExport: 'Guardar o copiar archivo', modalPin: 'PIN', ariaBackspace: 'Borrar', pickerMonthYearTitle: 'Elegir mes (01-12) y a\u00f1o', catSalary: 'Salario', catFreelance: 'Freelance', catExtra: 'Ingreso extra', catOthers: 'Otros' }
        };
        Object.keys(I18N_EXTRA14).forEach(function (lg) {
            Object.keys(I18N_EXTRA14[lg]).forEach(function (k) { I18N[lg][k] = I18N_EXTRA14[lg][k]; });
        });


        var I18N_EXTRA15 = {
            'pt-BR': { cardsBtn: "Cart\u00f5es de cr\u00e9dito", cardsTitle: "Cart\u00f5es de cr\u00e9dito", cardsIntro: "Cadastre s\u00f3 o nome e o dia de fechamento da fatura. O Zel\u00f4 n\u00e3o pede nem guarda n\u00famero, titular, validade, CVV ou limite.", cardNameLabel: "Nome do cart\u00e3o", cardNamePh: "Ex.: Roxinho", cardCloseLabel: "Dia de fechamento da fatura (1 a 31)", cardAddBtn: "Adicionar cart\u00e3o", cardSaveBtn: "Salvar cart\u00e3o", cardCancelEdit: "Cancelar edi\u00e7\u00e3o", cardEmpty: "Nenhum cart\u00e3o cadastrado.", cardCloses: "fecha dia {d}", cardEditAria: "Editar o cart\u00e3o {n}", cardDeleteAria: "Excluir o cart\u00e3o {n}", cardDeleteAsk: "Excluir {n}? As despesas j\u00e1 lan\u00e7adas continuam com o nome dele.", cardDeleteYes: "Excluir", cardDeleteNo: "Manter", toastCardSaved: "Cart\u00e3o salvo.", toastCardDeleted: "Cart\u00e3o exclu\u00eddo.", toastCardInvalid: "Informe o nome e um dia de fechamento de 1 a 31.", lblEntryDate: "Data do lan\u00e7amento", lblPayment: "Forma de pagamento", payCash: "\u00c0 vista", payCredit: "Cr\u00e9dito", payNoCards: "Nenhum cart\u00e3o cadastrado. Cadastre um em \"Cart\u00f5es de cr\u00e9dito\", na aba Despesas.", payNeedCard: "Escolha um cart\u00e3o para lan\u00e7ar no cr\u00e9dito.", payPreviewSame: "Entra na fatura de {m} (o cart\u00e3o fecha dia {c}).", payPreviewMoved: "A compra de {d} passou do fechamento (dia {c}): entra na fatura de {m}.", tagCredit: "Cr\u00e9dito \u2022 {c}", tagCreditRef: "Cr\u00e9dito \u2022 {c} \u2022 ref. {m}", toastPostedCredit: "Lan\u00e7ado no cr\u00e9dito: fatura de {m} ({c}).", toastPostedOther: "Lan\u00e7ado em {m}.", hintGroupEdit: "A data, a forma de pagamento e o cart\u00e3o valem para todas as parcelas.", exColDate: "Data", exColPay: "Pagamento", toastBadDate: "Informe uma data v\u00e1lida.", faqQ17: "Como lan\u00e7ar uma compra no cart\u00e3o de cr\u00e9dito?", faqA17: "Na aba Despesas, toque em \"Cart\u00f5es de cr\u00e9dito\" e cadastre o nome e o dia de fechamento da fatura (sem n\u00famero, titular ou limite). Depois, ao lan\u00e7ar uma despesa, escolha \"Cr\u00e9dito\" e o cart\u00e3o. Se a data da compra passar do fechamento, a despesa entra na fatura do m\u00eas seguinte, e o item mostra de onde ela veio (por exemplo, \"Cr\u00e9dito \u2022 Roxinho \u2022 ref. 12/2026\"). Voc\u00ea tamb\u00e9m pode alterar a data do lan\u00e7amento em despesas e receitas, inclusive depois de salvas." },
            'en': { cardsBtn: "Credit cards", cardsTitle: "Credit cards", cardsIntro: "Add only the card name and the statement closing day. Zel\u00f4 never asks for or stores the number, holder, expiry, CVV or limit.", cardNameLabel: "Card name", cardNamePh: "E.g.: Purple", cardCloseLabel: "Statement closing day (1 to 31)", cardAddBtn: "Add card", cardSaveBtn: "Save card", cardCancelEdit: "Cancel editing", cardEmpty: "No cards yet.", cardCloses: "closes on day {d}", cardEditAria: "Edit card {n}", cardDeleteAria: "Delete card {n}", cardDeleteAsk: "Delete {n}? Expenses already recorded keep its name.", cardDeleteYes: "Delete", cardDeleteNo: "Keep", toastCardSaved: "Card saved.", toastCardDeleted: "Card deleted.", toastCardInvalid: "Enter a name and a closing day from 1 to 31.", lblEntryDate: "Entry date", lblPayment: "Payment method", payCash: "Cash", payCredit: "Credit", payNoCards: "No cards yet. Add one under \"Credit cards\" in the Expenses tab.", payNeedCard: "Choose a card to record on credit.", payPreviewSame: "Goes on the {m} statement (the card closes on day {c}).", payPreviewMoved: "The purchase on {d} is past the closing (day {c}): it goes on the {m} statement.", tagCredit: "Credit \u2022 {c}", tagCreditRef: "Credit \u2022 {c} \u2022 ref. {m}", toastPostedCredit: "Recorded on credit: {m} statement ({c}).", toastPostedOther: "Recorded in {m}.", hintGroupEdit: "The date, payment method and card apply to all installments.", exColDate: "Date", exColPay: "Payment", toastBadDate: "Enter a valid date.", faqQ17: "How do I record a credit card purchase?", faqA17: "In the Expenses tab, tap \"Credit cards\" and add the card name and the statement closing day (no number, holder or limit). Then, when you record an expense, choose \"Credit\" and the card. If the purchase date is past the closing, the expense goes on next month's statement, and the item shows where it came from (for example, \"Credit \u2022 Purple \u2022 ref. 12/2026\"). You can also change the entry date of expenses and income, even after they are saved." },
            'de': { cardsBtn: "Kreditkarten", cardsTitle: "Kreditkarten", cardsIntro: "Erfassen Sie nur den Kartennamen und den Abschlusstag der Abrechnung. Zel\u00f4 fragt nie nach Kartennummer, Inhaber, Ablaufdatum, CVV oder Limit und speichert sie auch nicht.", cardNameLabel: "Kartenname", cardNamePh: "Z. B.: Lila", cardCloseLabel: "Abschlusstag der Abrechnung (1 bis 31)", cardAddBtn: "Karte hinzuf\u00fcgen", cardSaveBtn: "Karte speichern", cardCancelEdit: "Bearbeitung abbrechen", cardEmpty: "Noch keine Karten.", cardCloses: "Abschluss am {d}.", cardEditAria: "Karte {n} bearbeiten", cardDeleteAria: "Karte {n} l\u00f6schen", cardDeleteAsk: "{n} l\u00f6schen? Bereits erfasste Ausgaben behalten den Namen.", cardDeleteYes: "L\u00f6schen", cardDeleteNo: "Behalten", toastCardSaved: "Karte gespeichert.", toastCardDeleted: "Karte gel\u00f6scht.", toastCardInvalid: "Geben Sie einen Namen und einen Abschlusstag von 1 bis 31 ein.", lblEntryDate: "Buchungsdatum", lblPayment: "Zahlungsart", payCash: "Bar", payCredit: "Kredit", payNoCards: "Noch keine Karten. Legen Sie eine unter \u201eKreditkarten\u201c im Tab Ausgaben an.", payNeedCard: "W\u00e4hlen Sie eine Karte f\u00fcr die Kreditbuchung.", payPreviewSame: "Kommt auf die Abrechnung {m} (Abschluss der Karte am {c}.).", payPreviewMoved: "Der Kauf vom {d} liegt nach dem Abschluss (am {c}.): er kommt auf die Abrechnung {m}.", tagCredit: "Kredit \u2022 {c}", tagCreditRef: "Kredit \u2022 {c} \u2022 Ref. {m}", toastPostedCredit: "Auf Kredit gebucht: Abrechnung {m} ({c}).", toastPostedOther: "Gebucht f\u00fcr {m}.", hintGroupEdit: "Datum, Zahlungsart und Karte gelten f\u00fcr alle Raten.", exColDate: "Datum", exColPay: "Zahlung", toastBadDate: "Geben Sie ein g\u00fcltiges Datum ein.", faqQ17: "Wie erfasse ich einen Kauf mit der Kreditkarte?", faqA17: "Tippen Sie im Tab Ausgaben auf \u201eKreditkarten\u201c und legen Sie Kartenname und Abschlusstag der Abrechnung an (ohne Nummer, Inhaber oder Limit). W\u00e4hlen Sie beim Erfassen einer Ausgabe dann \u201eKredit\u201c und die Karte. Liegt das Kaufdatum nach dem Abschluss, kommt die Ausgabe auf die Abrechnung des Folgemonats, und der Eintrag zeigt die Herkunft (zum Beispiel \u201eKredit \u2022 Lila \u2022 Ref. 12/2026\u201c). Das Buchungsdatum von Ausgaben und Einnahmen k\u00f6nnen Sie auch nach dem Speichern \u00e4ndern." },
            'es': { cardsBtn: "Tarjetas de cr\u00e9dito", cardsTitle: "Tarjetas de cr\u00e9dito", cardsIntro: "Registra solo el nombre de la tarjeta y el d\u00eda de cierre del extracto. Zel\u00f4 nunca pide ni guarda n\u00famero, titular, vencimiento, CVV ni l\u00edmite.", cardNameLabel: "Nombre de la tarjeta", cardNamePh: "Ej.: Morada", cardCloseLabel: "D\u00eda de cierre del extracto (1 a 31)", cardAddBtn: "A\u00f1adir tarjeta", cardSaveBtn: "Guardar tarjeta", cardCancelEdit: "Cancelar edici\u00f3n", cardEmpty: "A\u00fan no hay tarjetas.", cardCloses: "cierra el d\u00eda {d}", cardEditAria: "Editar la tarjeta {n}", cardDeleteAria: "Borrar la tarjeta {n}", cardDeleteAsk: "\u00bfBorrar {n}? Los gastos ya registrados conservan su nombre.", cardDeleteYes: "Borrar", cardDeleteNo: "Mantener", toastCardSaved: "Tarjeta guardada.", toastCardDeleted: "Tarjeta borrada.", toastCardInvalid: "Indica un nombre y un d\u00eda de cierre de 1 a 31.", lblEntryDate: "Fecha del registro", lblPayment: "Forma de pago", payCash: "Al contado", payCredit: "Cr\u00e9dito", payNoCards: "A\u00fan no hay tarjetas. A\u00f1ade una en \"Tarjetas de cr\u00e9dito\", en la pesta\u00f1a Gastos.", payNeedCard: "Elige una tarjeta para registrar a cr\u00e9dito.", payPreviewSame: "Entra en el extracto de {m} (la tarjeta cierra el d\u00eda {c}).", payPreviewMoved: "La compra del {d} pas\u00f3 el cierre (d\u00eda {c}): entra en el extracto de {m}.", tagCredit: "Cr\u00e9dito \u2022 {c}", tagCreditRef: "Cr\u00e9dito \u2022 {c} \u2022 ref. {m}", toastPostedCredit: "Registrado a cr\u00e9dito: extracto de {m} ({c}).", toastPostedOther: "Registrado en {m}.", hintGroupEdit: "La fecha, la forma de pago y la tarjeta valen para todas las cuotas.", exColDate: "Fecha", exColPay: "Pago", toastBadDate: "Indica una fecha v\u00e1lida.", faqQ17: "\u00bfC\u00f3mo registro una compra con tarjeta de cr\u00e9dito?", faqA17: "En la pesta\u00f1a Gastos, toca \"Tarjetas de cr\u00e9dito\" y registra el nombre y el d\u00eda de cierre del extracto (sin n\u00famero, titular ni l\u00edmite). Despu\u00e9s, al registrar un gasto, elige \"Cr\u00e9dito\" y la tarjeta. Si la fecha de la compra pasa del cierre, el gasto entra en el extracto del mes siguiente, y el elemento muestra de d\u00f3nde viene (por ejemplo, \"Cr\u00e9dito \u2022 Morada \u2022 ref. 12/2026\"). Tambi\u00e9n puedes cambiar la fecha de gastos e ingresos, incluso despu\u00e9s de guardarlos." }
        };
        Object.keys(I18N_EXTRA15).forEach(function (lg) {
            Object.keys(I18N_EXTRA15[lg]).forEach(function (k) { I18N[lg][k] = I18N_EXTRA15[lg][k]; });
        });

        function decSep() { return langInfo().dec; }
        function thouSep() { return langInfo().thou; }

        var IS_EMBEDDED = false;
        try {
            IS_EMBEDDED = window.self !== window.top;
        } catch (e) {
            IS_EMBEDDED = true;
        }
        if (IS_EMBEDDED && document.documentElement) {
            document.documentElement.classList.add('is-embedded');
        }

        var SafeStorage = (function () {
            var memoryStore = {};
            var persistentAvailable = true;

            try {
                var probeKey = '__ff_probe__';
                window.localStorage.setItem(probeKey, '1');
                window.localStorage.removeItem(probeKey);
            } catch (e) {
                persistentAvailable = false;
            }

            return {
                isPersistent: function () {
                    return persistentAvailable;
                },
                getItem: function (key) {
                    if (persistentAvailable) {
                        try {
                            return window.localStorage.getItem(key);
                        } catch (e) {
                            persistentAvailable = false;
                        }
                    }
                    return Object.prototype.hasOwnProperty.call(memoryStore, key) ? memoryStore[key] : null;
                },
                setItem: function (key, val) {
                    memoryStore[key] = String(val);
                    if (persistentAvailable) {
                        try {
                            window.localStorage.setItem(key, String(val));
                            return true;
                        } catch (e) {
                            persistentAvailable = false;
                        }
                    }
                    return false;
                },
                removeItem: function (key) {
                    delete memoryStore[key];
                    if (persistentAvailable) {
                        try {
                            window.localStorage.removeItem(key);
                        } catch (e) {
                            persistentAvailable = false;
                        }
                    }
                }
            };
        })();

        var SVG_ICONS = {
            edit: '<svg class="svg-ico-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"/></svg>',
            close: '<svg class="svg-ico-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>',
            repeat: '<svg class="svg-ico-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><polyline points="17 1 21 5 17 9"/><path d="M3 11V9a4 4 0 0 1 4-4h14"/><polyline points="7 23 3 19 7 15"/><path d="M21 13v2a4 4 0 0 1-4 4H3"/></svg>',
            eyeOpen: '<svg class="svg-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M1.8 12C4.6 6.8 8 4.8 12 4.8S19.4 6.8 22.2 12C19.4 17.2 16 19.2 12 19.2S4.6 17.2 1.8 12Z"/><circle cx="12" cy="12" r="4.1"/><circle cx="12" cy="12" r="1.7" fill="#059669" stroke="none"/></svg>',
            eyeOff: '<svg class="svg-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><g transform="translate(0 -1.6)"><path d="M2.5 9.5C5.5 15.2 18.5 15.2 21.5 9.5"/><path d="M12 15.2V18.6M6.4 13.6L4.7 16.3M17.6 13.6L19.3 16.3"/></g></svg>'
        };

        var CATEGORIES = {
            'Alimenta\u00e7\u00e3o': { color: '#7c3aed', bg: '#f3e8ff', fg: '#5b21b6' },
            'Transporte': { color: '#4f46e5', bg: '#eef2ff', fg: '#3730a3' },
            'Moradia': { color: '#6d28d9', bg: '#ede9fe', fg: '#4c1d95' },
            'Sa\u00fade': { color: '#e11d48', bg: '#ffe4e6', fg: '#9f1239' },
            'Lazer': { color: '#a855f7', bg: '#faf5ff', fg: '#6b21a8' },
            'Educa\u00e7\u00e3o': { color: '#0284c7', bg: '#e0f2fe', fg: '#075985' },
            'Compras': { color: '#d946ef', bg: '#fdf4ff', fg: '#86198f' },
            'Investimentos': { color: '#059669', bg: '#d1fae5', fg: '#065f46' },
            'Outros': { color: '#64748b', bg: '#f1f5f9', fg: '#334155' }
        };

        var KEYWORD_RULES = [
            { cat: 'Alimenta\u00e7\u00e3o', words: ['mercado', 'supermercado', 'padaria', 'almoco', 'almo\u00e7o', 'jantar', 'cafe', 'caf\u00e9', 'lanche', 'pizza', 'ifood', 'restaurante', 'acougue', 'a\u00e7ougue', 'feira', 'groceries', 'lunch', 'dinner', 'coffee', 'restaurant', 'bakery', 'supermarket', 'mittagessen', 'abendessen', 'kaffee', 'supermarkt', 'b\u00e4ckerei', 'almuerzo', 'cena', 'comida', 'panader\u00eda'] },
            { cat: 'Transporte', words: ['uber', '99', 'taxi', 't\u00e1xi', 'gasolina', 'combustivel', 'combust\u00edvel', 'etanol', 'onibus', '\u00f4nibus', 'metro', 'metr\u00f4', 'estacionamento', 'pedagio', 'ped\u00e1gio', 'parking', 'toll', 'benzin', 'tanken', 'bahn', 'parkplatz', 'autob\u00fas', 'tren', 'peaje', 'combustible'] },
            { cat: 'Moradia', words: ['aluguel', 'condominio', 'condom\u00ednio', 'luz', 'energia', 'agua', '\u00e1gua', 'internet', 'wifi', 'gas', 'g\u00e1s', 'iptu', 'electricity', 'miete', 'strom', 'wasser', 'alquiler', 'electricidad'] },
            { cat: 'Sa\u00fade', words: ['farmacia', 'farm\u00e1cia', 'remedio', 'rem\u00e9dio', 'medico', 'm\u00e9dico', 'consulta', 'exame', 'dentista', 'academia', 'pharmacy', 'doctor', 'dentist', 'gym', 'apotheke', 'arzt', 'zahnarzt', 'fitnessstudio', 'dentista'] },
            { cat: 'Lazer', words: ['cinema', 'netflix', 'spotify', 'show', 'viagem', 'hotel', 'bar', 'cerveja', 'jogo', 'steam', 'movie', 'concert', 'beer', 'kino', 'konzert', 'reise', 'bier', 'cine', 'concierto', 'viaje', 'cerveza'] },
            { cat: 'Educa\u00e7\u00e3o', words: ['curso', 'faculdade', 'escola', 'livro', 'apostila', 'mensalidade', 'course', 'school', 'tuition', 'kurs', 'schule', 'buch', 'escuela', 'libro'] },
            { cat: 'Compras', words: ['roupa', 'tenis', 't\u00eanis', 'sapato', 'amazon', 'shopee', 'mercado livre', 'celular', 'tv', 'presente', 'clothes', 'shoes', 'phone', 'gift', 'kleidung', 'schuhe', 'handy', 'geschenk', 'ropa', 'zapatos', 'regalo'] }
        ];

        function getTodayYYYYMM() {
            var now = new Date();
            return now.getFullYear() + '-' + String(now.getMonth() + 1).padStart(2, '0');
        }

        function isValidYYYYMM(str) {
            return typeof str === 'string' && /^\d{4}-(0[1-9]|1[0-2])$/.test(str);
        }

        function formatMonthMMYYYY(ym) {
            if (!isValidYYYYMM(ym)) return '12/2026';
            var parts = ym.split('-');
            return parts[1] + '/' + parts[0];
        }

        function addMonths(ym, delta) {
            var base = isValidYYYYMM(ym) ? ym : getTodayYYYYMM();
            var parts = base.split('-');
            var y = parseInt(parts[0], 10);
            var m = parseInt(parts[1], 10) - 1;
            var d = new Date(y, m + delta, 1);
            return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0');
        }

        function compareYYYYMM(a, b) {
            if (a === b) return 0;
            return a < b ? -1 : 1;
        }

        function safeNum(val, fallback, minVal, maxVal) {
            var n = typeof val === 'number' ? val : parseFloat(String(val || '').replace(',', '.'));
            if (!isFinite(n) || isNaN(n)) return fallback !== undefined ? fallback : 0;
            if (minVal !== undefined && n < minVal) n = minVal;
            if (maxVal !== undefined && n > maxVal) n = maxVal;
            return n;
        }

        function parseBRNumber(raw) {
            if (typeof raw === 'number') return isFinite(raw) ? raw : NaN;
            if (typeof raw !== 'string') return NaN;
            var cleaned = raw.trim().replace(/R\$/gi, '').replace(/\s+/g, '');
            if (!cleaned) return NaN;
            if (cleaned.indexOf(',') > -1 && cleaned.indexOf('.') > -1) {
                if (cleaned.lastIndexOf(',') > cleaned.lastIndexOf('.')) {
                    cleaned = cleaned.replace(/\./g, '').replace(',', '.');
                } else {
                    cleaned = cleaned.replace(/,/g, '');
                }
            } else if (cleaned.indexOf(',') > -1) {
                cleaned = cleaned.replace(',', '.');
            }
            var num = parseFloat(cleaned);
            return isFinite(num) ? num : NaN;
        }

        function sanitizePlainText(str, maxLen) {
            var cleaned = String(str == null ? '' : str)
                .replace(/[\u0000-\u001F\u007F]/g, ' ')
                .replace(/[<>]/g, '')
                .replace(/\s+/g, ' ')
                .trim();
            if (maxLen && cleaned.length > maxLen) {
                cleaned = cleaned.slice(0, maxLen).trim();
            }
            return cleaned;
        }

        function escapeHtml(str) {
            return String(str == null ? '' : str)
                .replace(/&/g, '&amp;')
                .replace(/</g, '&lt;')
                .replace(/>/g, '&gt;')
                .replace(/"/g, '&quot;')
                .replace(/'/g, '&#39;');
        }

        function uid(prefix) {
            return (prefix || 'id') + '_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 7);
        }

        var appState = {
            cards: [],
            currentMonth: getTodayYYYYMM(),
            activeTab: 'overview',
            historyRange: '6M',
            initialBalance: 0,
            initialBalanceMonth: null,
            goals: [],
            categoryRules: {},
            dueDayFuture: false,
            language: 'pt-BR',
            currencySymbol: 'R$',
            transactions: [],
            investments: []
        };

        var uiFlags = {
            quickRecurring: false,
            incomeRecurring: false,
            recentExpanded: false,
            allocMode: 'quotas',
            goalHistoryOpen: {},
            privacyMode: false,
            language: 'pt-BR',
            currencySymbol: 'R$',
            pickerYear: parseInt(getTodayYYYYMM().split('-')[0], 10)
        };

        // Textos das funções do Zelô (complementam e substituem os pacotes acima)
        var I18N_ZELO = {
            "pt-BR": {"invBack": "Voltar", "invWelcome": "Comece sua carteira", "invWelcomeSub": "Acompanhe seus dividendos mês a mês.", "invFirst": "Cadastrar primeiro ativo", "invHave": "Já tenho cotas", "range1M": "1M", "range3M": "3M", "range6M": "6M", "range1Y": "1 ano", "rangeALL": "Tudo", "catFilter": "Filtrar categorias", "catShowAll": "Mostrar todas", "catNone": "Nenhuma categoria selecionada.", "payDayLbl": "Dia do pagamento (opcional)", "invQty": "{q} cotas", "divHistory": "Histórico de dividendos", "divTotal": "Total no período", "invNew": "+ Novo ativo", "dividendsShort": "Dividendos", "monthTop": "Maiores de {m}", "initEdit": "Editar saldo inicial", "goalDateLbl": "Data desejada (opcional)", "goalPlan": "Para chegar até {d}, guarde {v} por mês.", "goalLate": "A data desejada já passou.", "incSearch": "Buscar receita...", "allCats": "Todas as categorias", "cmpMore": "↑ {v} a mais que em {m}", "cmpLess": "↓ {v} a menos que em {m}", "cmpSame": "Igual a {m}", "noResult": "Nada encontrado.", "invName": "Nome da despesa", "invBtn": "Importar fatura (.csv / .xlsx)", "invReview": "Revisar fatura", "invCardLabel": "Cartão", "invMonth": "Mês da fatura", "invOk": "Lançar selecionadas", "invCancel": "Cancelar", "invNoMonth": "Escolha o mês da fatura.", "invDone": "{n} despesa(s) lançada(s).", "invEmpty": "Não encontrei despesas com data, descrição e valor.", "invFail": "Não consegui ler o arquivo (limite: 2 MB e 3.000 linhas).", "invDup": "já lançada", "invNext": "+{n} parcelas futuras", "invCat": "Categoria de", "pixDone": "Código Pix copiado.", "pixCopy": "Copiar código Pix", "tipsClose": "Fechar", "tipsKofi": "Ko-fi", "billTitle": "Fatura atual", "billCloses": "Fecha em {d}", "dueTitle": "A vencer em 7 dias", "dueToday": "Hoje", "dueTomorrow": "Amanhã", "dueIn": "Em {n} dias", "freqLabel": "Atalhos frequentes", "moreOpts": "Mais opções", "lessOpts": "Menos opções", "entryDeleted": "Lançamento excluído", "undoBtn": "Desfazer", "pendingShort": "Pendente", "incNewSub": "Dividendos entram sozinhos.", "incRecTitle": "Repetir todo mês", "incRecSub": "", "expRecSub": "", "lblEntryDate": "Data", "catAutoAI": "Automática", "recordedOn": "Despesa registrada em: "},
            "en": {"invBack": "Back", "invWelcome": "Start your portfolio", "invWelcomeSub": "Track your dividends month by month.", "invFirst": "Add your first asset", "invHave": "I already own shares", "range1M": "1M", "range3M": "3M", "range6M": "6M", "range1Y": "1 yr", "rangeALL": "All", "catFilter": "Filter categories", "catShowAll": "Show all", "catNone": "No category selected.", "payDayLbl": "Payment day (optional)", "invQty": "{q} shares", "divHistory": "Dividend history", "divTotal": "Total in period", "invNew": "+ New asset", "dividendsShort": "Dividends", "monthTop": "Top entries of {m}", "initEdit": "Edit opening balance", "goalDateLbl": "Target date (optional)", "goalPlan": "To get there by {d}, save {v} per month.", "goalLate": "The target date has passed.", "incSearch": "Search income...", "allCats": "All categories", "cmpMore": "↑ {v} more than in {m}", "cmpLess": "↓ {v} less than in {m}", "cmpSame": "Same as {m}", "noResult": "Nothing found.", "invName": "Expense name", "invBtn": "Import statement (.csv / .xlsx)", "invReview": "Review statement", "invCardLabel": "Card", "invMonth": "Statement month", "invOk": "Add selected", "invCancel": "Cancel", "invNoMonth": "Choose the statement month.", "invDone": "{n} expense(s) added.", "invEmpty": "No expenses with date, description and amount found.", "invFail": "Could not read the file (limit: 2 MB and 3,000 rows).", "invDup": "already added", "invNext": "+{n} future installments", "invCat": "Category of", "pixDone": "Pix code copied.", "pixCopy": "Copy Pix code", "tipsClose": "Close", "tipsKofi": "Ko-fi", "billTitle": "Current statement", "billCloses": "Closes on {d}", "dueTitle": "Due in 7 days", "dueToday": "Today", "dueTomorrow": "Tomorrow", "dueIn": "In {n} days", "freqLabel": "Frequent shortcuts", "moreOpts": "More options", "lessOpts": "Fewer options", "entryDeleted": "Entry deleted", "undoBtn": "Undo", "pendingShort": "Pending", "incNewSub": "Dividends are added automatically.", "incRecTitle": "Repeat monthly", "incRecSub": "", "expRecSub": "", "lblEntryDate": "Date", "catAutoAI": "Automatic", "recordedOn": "Expense recorded on: "},
            "es": {"invBack": "Volver", "invWelcome": "Empieza tu cartera", "invWelcomeSub": "Sigue tus dividendos mes a mes.", "invFirst": "Registrar primer activo", "invHave": "Ya tengo cuotas", "range1M": "1M", "range3M": "3M", "range6M": "6M", "range1Y": "1 año", "rangeALL": "Todo", "catFilter": "Filtrar categorías", "catShowAll": "Mostrar todas", "catNone": "Ninguna categoría seleccionada.", "payDayLbl": "Día de pago (opcional)", "invQty": "{q} cuotas", "divHistory": "Historial de dividendos", "divTotal": "Total del período", "invNew": "+ Nuevo activo", "dividendsShort": "Dividendos", "monthTop": "Mayores de {m}", "initEdit": "Editar saldo inicial", "goalDateLbl": "Fecha deseada (opcional)", "goalPlan": "Para llegar en {d}, ahorra {v} al mes.", "goalLate": "La fecha deseada ya pasó.", "incSearch": "Buscar ingreso...", "allCats": "Todas las categorías", "cmpMore": "↑ {v} más que en {m}", "cmpLess": "↓ {v} menos que en {m}", "cmpSame": "Igual que {m}", "noResult": "Nada encontrado.", "invName": "Nombre del gasto", "invBtn": "Importar extracto (.csv / .xlsx)", "invReview": "Revisar extracto", "invCardLabel": "Tarjeta", "invMonth": "Mes del extracto", "invOk": "Añadir seleccionadas", "invCancel": "Cancelar", "invNoMonth": "Elige el mes del extracto.", "invDone": "{n} gasto(s) añadido(s).", "invEmpty": "No encontré gastos con fecha, descripción y valor.", "invFail": "No pude leer el archivo (límite: 2 MB y 3.000 filas).", "invDup": "ya registrado", "invNext": "+{n} cuotas futuras", "invCat": "Categoría de", "pixDone": "Código Pix copiado.", "pixCopy": "Copiar código Pix", "tipsClose": "Cerrar", "tipsKofi": "Ko-fi", "billTitle": "Extracto actual", "billCloses": "Cierra el {d}", "dueTitle": "Vence en 7 días", "dueToday": "Hoy", "dueTomorrow": "Mañana", "dueIn": "En {n} días", "freqLabel": "Atajos frecuentes", "moreOpts": "Más opciones", "lessOpts": "Menos opciones", "entryDeleted": "Registro eliminado", "undoBtn": "Deshacer", "pendingShort": "Pendiente", "incNewSub": "Los dividendos entran solos.", "incRecTitle": "Repetir cada mes", "incRecSub": "", "expRecSub": "", "lblEntryDate": "Fecha", "catAutoAI": "Automática", "recordedOn": "Gasto registrado el: "},
            "de": {"invBack": "Zurück", "invWelcome": "Starte dein Depot", "invWelcomeSub": "Verfolge deine Dividenden Monat für Monat.", "invFirst": "Erste Anlage erfassen", "invHave": "Ich habe schon Anteile", "range1M": "1M", "range3M": "3M", "range6M": "6M", "range1Y": "1 J.", "rangeALL": "Alle", "catFilter": "Kategorien filtern", "catShowAll": "Alle anzeigen", "catNone": "Keine Kategorie ausgewählt.", "payDayLbl": "Zahltag (optional)", "invQty": "{q} Anteile", "divHistory": "Dividendenverlauf", "divTotal": "Summe im Zeitraum", "invNew": "+ Neue Anlage", "dividendsShort": "Dividenden", "monthTop": "Größte Posten {m}", "initEdit": "Anfangssaldo ändern", "goalDateLbl": "Zieldatum (optional)", "goalPlan": "Um es bis {d} zu schaffen, spare {v} pro Monat.", "goalLate": "Das Zieldatum ist vorbei.", "incSearch": "Einnahme suchen...", "allCats": "Alle Kategorien", "cmpMore": "↑ {v} mehr als in {m}", "cmpLess": "↓ {v} weniger als in {m}", "cmpSame": "Wie in {m}", "noResult": "Nichts gefunden.", "invName": "Name der Ausgabe", "invBtn": "Abrechnung importieren (.csv / .xlsx)", "invReview": "Abrechnung prüfen", "invCardLabel": "Karte", "invMonth": "Abrechnungsmonat", "invOk": "Ausgewählte buchen", "invCancel": "Abbrechen", "invNoMonth": "Bitte Abrechnungsmonat wählen.", "invDone": "{n} Ausgabe(n) gebucht.", "invEmpty": "Keine Ausgaben mit Datum, Beschreibung und Betrag gefunden.", "invFail": "Datei konnte nicht gelesen werden (Limit: 2 MB und 3.000 Zeilen).", "invDup": "bereits gebucht", "invNext": "+{n} künftige Raten", "invCat": "Kategorie von", "pixDone": "Pix-Code kopiert.", "pixCopy": "Pix-Code kopieren", "tipsClose": "Schließen", "tipsKofi": "Ko-fi", "billTitle": "Aktuelle Abrechnung", "billCloses": "Abschluss am {d}", "dueTitle": "Fällig in 7 Tagen", "dueToday": "Heute", "dueTomorrow": "Morgen", "dueIn": "In {n} Tagen", "freqLabel": "Häufige Kürzel", "moreOpts": "Mehr Optionen", "lessOpts": "Weniger Optionen", "entryDeleted": "Eintrag gelöscht", "undoBtn": "Rückgängig", "pendingShort": "Offen", "incNewSub": "Dividenden kommen automatisch.", "incRecTitle": "Monatlich wiederholen", "incRecSub": "", "expRecSub": "", "lblEntryDate": "Datum", "catAutoAI": "Automatisch", "recordedOn": "Ausgabe erfasst am: "}
        };
        Object.keys(I18N_ZELO).forEach(function (lg) { Object.assign(I18N[lg], I18N_ZELO[lg]); });

        function t(key, vars) {
            var lang = SUPPORTED_LANGS.indexOf(uiFlags.language) > -1 ? uiFlags.language : DEFAULT_LANG;
            var dict = I18N[lang] || {};
            var str = '';
            if (Object.prototype.hasOwnProperty.call(dict, key)) str = dict[key];
            else if (window.console) console.warn('[i18n] texto sem tradu\u00e7\u00e3o em ' + lang + ': ' + key);
            if (vars && typeof vars === 'object') {
                Object.keys(vars).forEach(function (k) {
                    str = str.split('{' + k + '}').join(String(vars[k]));
                });
            }
            return str;
        }

        function translateCategory(catKey) {
            var lang = SUPPORTED_LANGS.indexOf(uiFlags.language) > -1 ? uiFlags.language : 'pt-BR';
            var dict = I18N[lang] || {};
            if (dict.categories && dict.categories[catKey]) return dict.categories[catKey];
            if (dict.incomeCategories && dict.incomeCategories[catKey]) return dict.incomeCategories[catKey];
            return catKey;
        }

        function getCurrencySymbol() {
            return SUPPORTED_CURRENCIES.indexOf(uiFlags.currencySymbol) > -1 ? uiFlags.currencySymbol : 'R$';
        }

        function formatBRL(value) {
            var sym = getCurrencySymbol();
            if (uiFlags.privacyMode) {
                return sym + ' \u2022\u2022\u2022\u2022\u2022';
            }
            var n = safeNum(value, 0);
            var sign = n < 0 ? '\u2212 ' : '';
            var abs = Math.abs(n).toFixed(2);
            var parts = abs.split('.');
            parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, thouSep());
            return sign + sym + ' ' + parts[0] + decSep() + parts[1];
        }

        function fmtPctSmart(n) {
            var r = Math.round(n * 10) / 10;
            return (Number.isInteger(r) ? r.toFixed(0) : r.toFixed(1)).replace('.', decSep());
        }

        function formatQty(q) {
            if (uiFlags.privacyMode) {
                return '\u2022\u2022\u2022';
            }
            var n = safeNum(q, 0, 0, 1e9);
            return Number.isInteger(n) ? String(n) : n.toFixed(2).replace('.', decSep());
        }

        function getTotalQuotas(inv) {
            if (!inv || typeof inv !== 'object') return 0;
            return Number((safeNum(inv.initialQuantity, 0, 0) + safeNum(inv.purchasedQuantity, 0, 0)).toFixed(4));
        }

        // ---------- Cartões de crédito, data do lançamento e forma de pagamento ----------
        function pad2(n) { return (n < 10 ? '0' : '') + n; }
        function todayISO() { var d = new Date(); return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate()); }
        function isISODateStr(v) {
            if (typeof v !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(v)) return false;
            var p = v.split('-'), d = new Date(+p[0], +p[1] - 1, +p[2]);
            return d.getFullYear() === +p[0] && d.getMonth() === +p[1] - 1 && d.getDate() === +p[2];
        }
        function daysInYM(ym) { var p = ym.split('-'); return new Date(+p[0], +p[1], 0).getDate(); }
        // Data padrão do lançamento: hoje; se o mês exibido não for o de hoje, o dia 1 do mês exibido (o item não "some" da tela)
        function defaultEntryDate() { var td = todayISO(); return td.slice(0, 7) === appState.currentMonth ? td : appState.currentMonth + '-01'; }
        function sanitizeCard(raw) {
            if (!raw || typeof raw !== 'object') return null;
            var name = sanitizePlainText(raw.name, 30), day = parseInt(raw.closeDay, 10);
            if (!name || !(day >= 1 && day <= 31)) return null;
            return { id: (typeof raw.id === 'string' && /^[\w-]{1,60}$/.test(raw.id)) ? raw.id : uid('card'), name: name, closeDay: day };
        }
        function cardById(id) {
            for (var i = 0; i < appState.cards.length; i++) { if (appState.cards[i].id === id) return appState.cards[i]; }
            return null;
        }
        // Fatura em que a compra entra: até o dia de fechamento (inclusive) vale o mês da compra; depois, o mês seguinte
        function statementMonth(iso, closeDay) {
            var ym = iso.slice(0, 7), day = parseInt(iso.slice(8, 10), 10);
            return day <= Math.min(closeDay, daysInYM(ym)) ? ym : addMonths(ym, 1);
        }
        function placeEntry(iso, payment, card) { return (payment === 'credit' && card) ? statementMonth(iso, card.closeDay) : iso.slice(0, 7); }
        function fmtEntryDate(iso, withYear) {
            var p = iso.split('-');
            if (langInfo().date === 'mdy') return p[1] + '/' + p[2] + (withYear ? '/' + p[0] : '');
            return p[2] + '/' + p[1] + (withYear ? '/' + p[0] : '');
        }
        function creditTagText(item) {
            if (item.payment !== 'credit') return '';
            var card = item.cardId ? cardById(item.cardId) : null, name = card ? card.name : (item.cardName || '');
            if (!name) name = t('payCredit');
            var base = item.activeInstallment ? addMonths(item.month, -(parseInt(String(item.activeInstallment).split('/')[0], 10) - 1)) : item.month;
            if (item.date && item.date.slice(0, 7) !== base) return t('tagCreditRef', { c: name, m: formatMonthMMYYYY(item.date.slice(0, 7)) });
            return t('tagCredit', { c: name });
        }
        // compact: lista de despesas (nome do cartão sem "ref." e sem a data, que fica no ícone "i")
        function entryChipsHtml(item, compact) {
            var out = '';
            if (item.payment === 'credit') {
                var card = item.cardId ? cardById(item.cardId) : null;
                var tag = compact ? t('tagCredit', { c: (card ? card.name : item.cardName) || t('payCredit') }) : creditTagText(item);
                out += '<span class="badge badge-indigo">' + escapeHtml(tag) + '</span>';
            }
            if (item.date && !compact) out += '<span class="badge badge-slate">' + escapeHtml(fmtEntryDate(item.date, false)) + '</span>';
            return out;
        }


        var payUI = { quick: { pay: 'cash', cardId: null }, edit: { pay: 'cash', cardId: null } };
        var cardEditId = null, cardDeleteAskId = null;

        // Lê data + forma de pagamento + cartão do formulário e já calcula o mês em que o item entra
        function resolvePlacement(ctx) {
            var di = document.getElementById(ctx + 'DateInput'), date = di ? di.value : '';
            if (!isISODateStr(date)) { showToast(t('toastBadDate')); return null; }
            var st = payUI[ctx], card = null;
            if (st.pay === 'credit') {
                card = st.cardId ? cardById(st.cardId) : null;
                if (!card) { showToast(t('payNeedCard')); return null; }
            }
            var payment = card ? 'credit' : 'cash';
            return { date: date, payment: payment, card: card, cardId: card ? card.id : null, cardName: card ? card.name : '', month: placeEntry(date, payment, card) };
        }
        // Edição: em compras parceladas a data, a forma de pagamento e o cartão valem para todas as parcelas
        function applyPlacement(tx, plc) {
            var list = tx.installmentGroupId ? appState.transactions.filter(function (x) { return x.installmentGroupId === tx.installmentGroupId; }) : [tx];
            list.forEach(function (x) {
                x.date = plc.date;
                if (x.type === 'expense') { x.payment = plc.payment; x.cardId = plc.cardId; x.cardName = plc.cardName; }
                x.month = addMonths(plc.month, x.installmentGroupId ? (x.installmentIndex || 1) - 1 : 0);
            });
        }
        function resetEntryDate(ctx) {
            var el = document.getElementById(ctx + 'DateInput');
            if (el) { el.removeAttribute('data-touched'); el.value = defaultEntryDate(); }
            updateCardPreview(ctx);
        }
        function syncDefaultDates() {
            ['quick', 'income'].forEach(function (ctx) {
                var el = document.getElementById(ctx + 'DateInput');
                if (el && !el.getAttribute('data-touched')) el.value = defaultEntryDate();
            });
            updateCardPreview('quick');
        }
        function updateCardPreview(ctx) {
            var prev = document.getElementById(ctx + 'CardPreview'), di = document.getElementById(ctx + 'DateInput');
            if (!prev || !di) return;
            var st = payUI[ctx], card = st.cardId ? cardById(st.cardId) : null;
            if (st.pay !== 'credit' || !card || !isISODateStr(di.value)) { prev.hidden = true; prev.textContent = ''; return; }
            var sm = statementMonth(di.value, card.closeDay);
            prev.textContent = sm !== di.value.slice(0, 7)
                ? t('payPreviewMoved', { d: fmtEntryDate(di.value, false), c: card.closeDay, m: formatMonthMMYYYY(sm) })
                : t('payPreviewSame', { m: formatMonthMMYYYY(sm), c: card.closeDay });
            prev.hidden = false;
        }
        function renderPaymentUI(ctx) {
            var st = payUI[ctx], box = document.getElementById(ctx + 'CardPicker'), group = document.querySelector('.seg[data-pay-ctx="' + ctx + '"]');
            if (!box || !group) return;
            Array.prototype.forEach.call(group.querySelectorAll('.seg-btn'), function (b) {
                var on = b.getAttribute('data-pay') === st.pay;
                b.classList.toggle('is-active', on);
                b.setAttribute('aria-checked', on ? 'true' : 'false');
            });
            box.innerHTML = '';
            box.hidden = st.pay !== 'credit';
            if (st.pay === 'credit') {
                if (!appState.cards.length) {
                    var p = document.createElement('p');
                    p.className = 'card-sub';
                    p.textContent = t('payNoCards');
                    box.appendChild(p);
                }
                appState.cards.forEach(function (c) {
                    var b = document.createElement('button'), on = c.id === st.cardId;
                    b.type = 'button';
                    b.className = 'card-opt' + (on ? ' is-selected' : '');
                    b.setAttribute('role', 'radio');
                    b.setAttribute('aria-checked', on ? 'true' : 'false');
                    b.setAttribute('data-card', c.id);
                    var n = document.createElement('span'), d = document.createElement('span');
                    n.className = 'card-opt-name'; n.textContent = c.name;
                    d.className = 'card-opt-close'; d.textContent = t('cardCloses', { d: c.closeDay });
                    b.appendChild(n); b.appendChild(d);
                    box.appendChild(b);
                });
            }
            updateCardPreview(ctx);
        }
        function renderCardsList() {
            var list = document.getElementById('cardsList');
            if (!list) return;
            list.innerHTML = '';
            if (!appState.cards.length) { var e = document.createElement('div'); e.className = 'empty-box'; e.textContent = t('cardEmpty'); list.appendChild(e); }
            appState.cards.forEach(function (c) {
                var row = document.createElement('div');
                row.className = 'card-row';
                if (cardDeleteAskId === c.id) {
                    row.innerHTML = '<div class="card-row-main"><span>' + escapeHtml(t('cardDeleteAsk', { n: c.name })) + '</span></div>' +
                        '<div class="card-row-actions"><button type="button" class="btn btn-secondary btn-sm" data-action="card-del-no">' + escapeHtml(t('cardDeleteNo')) + '</button>' +
                        '<button type="button" class="btn btn-danger btn-sm" data-action="card-del-yes" data-id="' + escapeHtml(c.id) + '">' + escapeHtml(t('cardDeleteYes')) + '</button></div>';
                } else {
                    row.innerHTML = '<div class="card-row-main"><strong>' + escapeHtml(c.name) + '</strong><span class="card-opt-close">' + escapeHtml(t('cardCloses', { d: c.closeDay })) + '</span></div>' +
                        '<div class="card-row-actions"><button type="button" class="mini-action-btn" data-action="card-edit" data-id="' + escapeHtml(c.id) + '" aria-label="' + escapeHtml(t('cardEditAria', { n: c.name })) + '"><svg class="svg-ico-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/></svg></button>' +
                        '<button type="button" class="mini-action-btn" data-action="card-del" data-id="' + escapeHtml(c.id) + '" aria-label="' + escapeHtml(t('cardDeleteAria', { n: c.name })) + '"><svg class="svg-ico-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg></button></div>';
                }
                list.appendChild(row);
            });
            var saveBtn = document.getElementById('cardSaveBtn'), cancel = document.getElementById('cardCancelBtn');
            if (saveBtn) saveBtn.textContent = t(cardEditId ? 'cardSaveBtn' : 'cardAddBtn');
            if (cancel) cancel.hidden = !cardEditId;
        }
        function resetCardForm() {
            cardEditId = null;
            document.getElementById('cardNameInput').value = '';
            document.getElementById('cardCloseInput').value = '';
        }
        function refreshCardViews() {
            ['quick', 'edit'].forEach(function (ctx) {
                if (payUI[ctx].cardId && !cardById(payUI[ctx].cardId) && ctx === 'quick') payUI[ctx].cardId = null;
                renderPaymentUI(ctx);
            });
            renderCardsList();
        }

        function sanitizeTransaction(raw) {
            if (!raw || typeof raw !== 'object') return null;
            var type = raw.type === 'income' ? 'income' : 'expense';
            var desc = sanitizePlainText(raw.description, 120);
            var amount = safeNum(raw.amount, 0, 0, 1e10);
            var month = isValidYYYYMM(raw.month) ? raw.month : appState.currentMonth;
            if (!desc || amount <= 0) return null;

            var cat = sanitizePlainText(raw.category, 40) || (type === 'income' ? 'Sal\u00e1rio' : 'Outros');
            if (type === 'expense' && !Object.prototype.hasOwnProperty.call(CATEGORIES, cat)) {
                cat = 'Outros';
            }

            return {
                id: sanitizePlainText(raw.id, 60) || uid('tx'),
                type: type,
                description: desc,
                amount: Number(amount.toFixed(2)),
                category: cat,
                month: month,
                recurring: Boolean(raw.recurring),
                installmentGroupId: raw.installmentGroupId ? sanitizePlainText(raw.installmentGroupId, 60) : null,
                importRef: raw.importRef ? sanitizePlainText(raw.importRef, 60) : null,
                installmentIndex: raw.installmentIndex ? Math.max(1, parseInt(raw.installmentIndex, 10) || 1) : null,
                totalInstallments: raw.totalInstallments ? Math.max(1, parseInt(raw.totalInstallments, 10) || 1) : null,
                date: isISODateStr(raw.date) ? raw.date : null,
                payment: (raw.type === 'expense' && raw.payment === 'credit') ? 'credit' : 'cash',
                cardId: (raw.type === 'expense' && raw.payment === 'credit' && raw.cardId) ? sanitizePlainText(raw.cardId, 60) : null,
                cardName: (raw.type === 'expense' && raw.payment === 'credit') ? sanitizePlainText(raw.cardName || '', 30) : '',
                excludedMonths: Array.isArray(raw.excludedMonths) ? raw.excludedMonths.filter(isValidYYYYMM) : [],
                dueDay: (Boolean(raw.recurring) && parseInt(raw.dueDay, 10) >= 1) ? Math.min(31, parseInt(raw.dueDay, 10)) : null,
                overrides: (function (o) {
                    var out = {};
                    if (o && typeof o === 'object') {
                        Object.keys(o).forEach(function (k) {
                            if (isValidYYYYMM(k) && typeof o[k] === 'boolean') out[k] = o[k];
                        });
                    }
                    return out;
                })(raw.overrides)
            };
        }

        function sanitizeInvestment(raw) {
            if (!raw || typeof raw !== 'object') return null;
            var name = sanitizePlainText(raw.name || raw.ticker, 24).toUpperCase();
            if (!name) return null;

            var initQty = 0;
            var boughtQty = 0;
            if (raw.initialQuantity !== undefined || raw.purchasedQuantity !== undefined) {
                initQty = safeNum(raw.initialQuantity, 0, 0, 1e9);
                boughtQty = safeNum(raw.purchasedQuantity, 0, 0, 1e9);
            } else if (raw.quantity !== undefined) {
                boughtQty = safeNum(raw.quantity, 0, 0, 1e9);
            }

            var divPerShare = safeNum(raw.dividendPerShare !== undefined ? raw.dividendPerShare : raw.dividend, 0, 0, 1e8);
            var startMonth = isValidYYYYMM(raw.startMonth) ? raw.startMonth : getTodayYYYYMM();
            var lots = [];
            if (Array.isArray(raw.lots)) {
                for (var li = 0; li < raw.lots.length; li++) {
                    var lt = raw.lots[li];
                    if (lt && isValidYYYYMM(lt.month) && safeNum(lt.qty, 0, 0) > 0) {
                        lots.push({ month: lt.month, qty: Number(safeNum(lt.qty, 0, 0, 1e9).toFixed(4)) });
                    }
                }
            }
            return {
                id: sanitizePlainText(raw.id, 60) || uid('inv'),
                name: name,
                initialQuantity: Number(initQty.toFixed(4)),
                purchasedQuantity: Number(boughtQty.toFixed(4)),
                dividendPerShare: Number(divPerShare.toFixed(4)),
                startMonth: startMonth,
                payDay: parsePayDay(raw.payDay),
                overrides: (function (o) {
                    var out = {};
                    Object.keys(o && typeof o === 'object' ? o : {}).forEach(function (k) {
                        if (isValidYYYYMM(k) && typeof o[k] === 'boolean') out[k] = o[k];
                    });
                    return out;
                })(raw.overrides),
                lots: lots
            };
        }

        function validateAndApplyParsedState(parsed) {
            if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
                return false;
            }
            var hasKnownSchema = (
                Array.isArray(parsed.transactions) ||
                Array.isArray(parsed.investments) ||
                typeof parsed.initialBalance === 'number' ||
                isValidYYYYMM(parsed.currentMonth)
            );
            if (!hasKnownSchema) return false;

            appState.currentMonth = isValidYYYYMM(parsed.currentMonth) ? parsed.currentMonth : getTodayYYYYMM();
            appState.activeTab = 'overview'; // o app sempre abre na Geral
            appState.historyRange = ['1M', '3M', '6M', '1Y', 'ALL'].indexOf(parsed.historyRange) > -1 ? parsed.historyRange : '6M';
            appState.initialBalance = safeNum(parsed.initialBalance, 0, -1e11, 1e11);
            appState.initialBalanceMonth = isValidYYYYMM(parsed.initialBalanceMonth) ? parsed.initialBalanceMonth : null;

            if (SUPPORTED_LANGS.indexOf(parsed.language) > -1) {
                uiFlags.language = parsed.language;
                appState.language = parsed.language;
            }
            if (SUPPORTED_CURRENCIES.indexOf(parsed.currencySymbol) > -1) {
                uiFlags.currencySymbol = parsed.currencySymbol;
                appState.currencySymbol = parsed.currencySymbol;
            }

            appState.transactions = [];
            var txs = Array.isArray(parsed.transactions) ? parsed.transactions : [];
            for (var i = 0; i < txs.length; i++) {
                var st = sanitizeTransaction(txs[i]);
                if (st) appState.transactions.push(st);
            }

            appState.investments = [];
            var invs = Array.isArray(parsed.investments) ? parsed.investments : [];
            for (var k = 0; k < invs.length; k++) {
                var si = sanitizeInvestment(invs[k]);
                if (si) appState.investments.push(si);
            }

            appState.cards = (Array.isArray(parsed.cards) ? parsed.cards : []).map(sanitizeCard).filter(Boolean).slice(0, 40);
            appState.goals = [];
            var gls = Array.isArray(parsed.goals) ? parsed.goals : [];
            var mainSeen = false;
            for (var gi = 0; gi < gls.length; gi++) {
                var sg = sanitizeGoal(gls[gi]);
                if (!sg) continue;
                if (sg.main) { if (mainSeen) sg.main = false; mainSeen = true; }
                appState.goals.push(sg);
            }

            appState.dueDayFuture = Boolean(parsed.dueDayFuture);
            appState.categoryRules = {};
            if (parsed.categoryRules && typeof parsed.categoryRules === 'object' && !Array.isArray(parsed.categoryRules)) {
                Object.keys(parsed.categoryRules).slice(0, 500).forEach(function (k) {
                    var v = parsed.categoryRules[k];
                    if (typeof v === 'string' && CATEGORIES[v] && k && k.length <= 120) appState.categoryRules[k] = v;
                });
            }

            uiFlags.pickerYear = parseInt(appState.currentMonth.split('-')[0], 10);
            return true;
        }

        function loadUiPreferences() {
            try {
                var raw = SafeStorage.getItem(UI_PREFS_KEY);
                if (!raw) return;
                var prefs = JSON.parse(raw);
                if (prefs && typeof prefs === 'object') {
                    if (SUPPORTED_LANGS.indexOf(prefs.language) > -1) {
                        uiFlags.language = prefs.language;
                        appState.language = prefs.language;
                    }
                    if (SUPPORTED_CURRENCIES.indexOf(prefs.currencySymbol) > -1) {
                        uiFlags.currencySymbol = prefs.currencySymbol;
                        appState.currencySymbol = prefs.currencySymbol;
                    }
                }
            } catch (e) {}
        }

        function saveUiPreferences() {
            appState.language = uiFlags.language;
            appState.currencySymbol = uiFlags.currencySymbol;
            SafeStorage.setItem(UI_PREFS_KEY, JSON.stringify({
                language: uiFlags.language,
                currencySymbol: uiFlags.currencySymbol
            }));
        }

        function loadPrivacyPreference() {
            uiFlags.privacyMode = SafeStorage.getItem(PRIVACY_PREF_KEY) === '1';
            syncPrivacyButtonUI();
        }

        function syncPrivacyButtonUI() {
            var btn = document.getElementById('btnPrivacyToggle');
            if (!btn) return;
            btn.classList.toggle('is-privacy-active', uiFlags.privacyMode);
            btn.setAttribute('aria-pressed', String(uiFlags.privacyMode));
            btn.innerHTML = uiFlags.privacyMode ? SVG_ICONS.eyeOff : SVG_ICONS.eyeOpen;
        }

        function loadState() {
            var raw = SafeStorage.getItem(STORAGE_KEY);
            if (!raw) {
                for (var i = 0; i < LEGACY_KEYS.length; i++) {
                    var leg = SafeStorage.getItem(LEGACY_KEYS[i]);
                    if (leg) {
                        raw = leg;
                        break;
                    }
                }
            }
            if (!raw) return;

            try {
                var parsed = JSON.parse(raw);
                if (parsed && parsed.encrypted === true) {
                    // Caso haja envelope antigo criptografado, mantem estado limpo sem travar
                    return;
                }
                validateAndApplyParsedState(parsed);
            } catch (e) {
                console.error('Erro ao ler dados locais:', e);
            }
        }

        // Espelho de segurança em IndexedDB (restaura se o localStorage vier vazio)
        function idbOpen(cb) {
            try {
                var req = window.indexedDB.open('financas_facil_db', 1);
                req.onupgradeneeded = function () { req.result.createObjectStore('kv'); };
                req.onsuccess = function () { cb(req.result); };
                req.onerror = function () { cb(null); };
            } catch (e) { cb(null); }
        }
        function idbSet(key, val) {
            idbOpen(function (db) {
                if (!db) return;
                try { db.transaction('kv', 'readwrite').objectStore('kv').put(val, key); } catch (e) {}
            });
        }
        function idbGet(key, cb) {
            idbOpen(function (db) {
                if (!db) { cb(null); return; }
                try {
                    var r = db.transaction('kv', 'readonly').objectStore('kv').get(key);
                    r.onsuccess = function () { cb(r.result || null); };
                    r.onerror = function () { cb(null); };
                } catch (e) { cb(null); }
            });
        }
        function restoreFromIdb() {
            idbGet(STORAGE_KEY, function (val) {
                if (!val) return;
                try {
                    if (validateAndApplyParsedState(JSON.parse(val))) {
                        SafeStorage.setItem(STORAGE_KEY, val);
                        applyStaticTranslations();
                        switchTab(appState.activeTab);
                        renderAll();
                    }
                } catch (e) {}
            });
        }

        function saveState() {
            appState.language = uiFlags.language;
            appState.currencySymbol = uiFlags.currencySymbol;
            var serialized = JSON.stringify(appState);
            var ok = SafeStorage.setItem(STORAGE_KEY, serialized);
            idbSet(STORAGE_KEY, serialized);
            var noticeEl = document.getElementById('iframeStorageNotice');
            if (noticeEl) {
                noticeEl.classList.toggle('is-visible', !ok && !SafeStorage.isPersistent());
            }
        }

        function populateCategorySelects() {
            var catKeys = Object.keys(CATEGORIES);
            var quickSel = document.getElementById('quickCategorySelect');
            if (quickSel) {
                var curQ = quickSel.value || 'AUTO';
                var qHtml = '<option value="AUTO">' + escapeHtml(t('catAutoAI')) + '</option>';
                for (var i = 0; i < catKeys.length; i++) {
                    qHtml += '<option value="' + escapeHtml(catKeys[i]) + '">' + escapeHtml(translateCategory(catKeys[i])) + '</option>';
                }
                quickSel.innerHTML = qHtml;
                quickSel.value = curQ;
            }

            var filterSel = document.getElementById('expenseCategoryFilter');
            if (filterSel) {
                var curF = filterSel.value || 'ALL';
                var fHtml = '<option value="ALL">' + escapeHtml(t('catAllFilter')) + '</option>';
                for (var k = 0; k < catKeys.length; k++) {
                    fHtml += '<option value="' + escapeHtml(catKeys[k]) + '">' + escapeHtml(translateCategory(catKeys[k])) + '</option>';
                }
                filterSel.innerHTML = fHtml;
                filterSel.value = curF;
            }
        }

        function applyStaticTranslations() {
            document.documentElement.setAttribute('lang', SUPPORTED_LANGS.indexOf(uiFlags.language) > -1 ? uiFlags.language : DEFAULT_LANG);
            var lang = SUPPORTED_LANGS.indexOf(uiFlags.language) > -1 ? uiFlags.language : 'pt-BR';
            var sym = getCurrencySymbol();
            if (document.documentElement) {
                document.documentElement.setAttribute('lang', lang);
            }

            var i18nNodes = document.querySelectorAll('[data-i18n]');
            for (var i = 0; i < i18nNodes.length; i++) {
                var el = i18nNodes[i];
                var key = el.getAttribute('data-i18n');
                if (key) {
                    el.textContent = t(key, { c: sym });
                }
            }

            var ariaNodes = document.querySelectorAll('[data-i18n-aria]');
            for (var an = 0; an < ariaNodes.length; an++) {
                ariaNodes[an].setAttribute('aria-label', t(ariaNodes[an].getAttribute('data-i18n-aria')));
            }
            var titleNodes = document.querySelectorAll('[data-i18n-title]');
            for (var tn = 0; tn < titleNodes.length; tn++) {
                titleNodes[tn].setAttribute('title', t(titleNodes[tn].getAttribute('data-i18n-title')));
            }

            var phNodes = document.querySelectorAll('[data-i18n-ph]');
            for (var pn = 0; pn < phNodes.length; pn++) {
                phNodes[pn].setAttribute('placeholder', t(phNodes[pn].getAttribute('data-i18n-ph')));
            }

            var lblInvDiv = document.getElementById('lblInvDividend');
            if (lblInvDiv) lblInvDiv.textContent = t('lblDivPerQuota', { c: sym });

            var lblIncAmt = document.getElementById('lblIncomeAmount');
            if (lblIncAmt) lblIncAmt.textContent = t('lblAmountCurrency', { c: sym });

            var lblEdAmt = document.getElementById('lblEditAmount');
            if (lblEdAmt) lblEdAmt.textContent = t('lblAmountCurrency', { c: sym });

            var lblEdInvDiv = document.getElementById('lblEditInvDividend');
            if (lblEdInvDiv) lblEdInvDiv.textContent = t('lblEditDivPerQuota', { c: sym });

            var initPortInp = document.getElementById('initialPortfolioInput');
            if (initPortInp) initPortInp.setAttribute('placeholder', t('invInitPlaceholder'));

            var invTickInp = document.getElementById('invTickerInput');
            if (invTickInp) invTickInp.setAttribute('placeholder', t('invTickerPlaceholder'));

            var quickMsgInp = document.getElementById('quickMessageInput');
            if (quickMsgInp) quickMsgInp.setAttribute('placeholder', t('expQuickPlaceholder'));

            var expSearchInp = document.getElementById('expenseSearchInput');
            if (expSearchInp) expSearchInp.setAttribute('placeholder', t('expSearchPlaceholder'));

            var incDescInp = document.getElementById('incomeDescInput');
            if (incDescInp) incDescInp.setAttribute('placeholder', t('incDescPlaceholder'));

            var incCatSel = document.getElementById('incomeCategorySelect');
            if (incCatSel) {
                var curIncCat = incCatSel.value || 'auto';
                var incKeys = ['Sal\u00e1rio', 'Freelance', 'Extra', 'Outros'];
                var incHtml = '<option value="auto">' + escapeHtml(t('catAutoAI')) + '</option>';
                for (var ic = 0; ic < incKeys.length; ic++) {
                    incHtml += '<option value="' + incKeys[ic] + '">' + escapeHtml(translateCategory(incKeys[ic])) + '</option>';
                }
                incCatSel.innerHTML = incHtml;
                incCatSel.value = curIncCat;
            }

            populateCategorySelects();

            var langSel = document.getElementById('settingsLanguageSelect');
            if (langSel) langSel.value = lang;

            var curSel = document.getElementById('settingsCurrencySelect');
            if (curSel) {
                var langIdx = SUPPORTED_LANGS.indexOf(lang);
                var curHtml = '';
                for (var ci = 0; ci < SUPPORTED_CURRENCIES.length; ci++) {
                    var cs = SUPPORTED_CURRENCIES[ci];
                    var cn = CURRENCY_NAMES[cs] ? CURRENCY_NAMES[cs][langIdx] : '';
                    curHtml += '<option value="' + escapeHtml(cs) + '">' + escapeHtml(cs + ' \u2014 ' + cn) + '</option>';
                }
                curSel.innerHTML = curHtml;
                curSel.value = sym;
            }

            var brandEl = document.getElementById('brandWordmark');
            document.title = 'Zel\u00f4';

            var FEEDBACK_LINKS = {
                'pt-BR': 'https://forms.gle/rN23vHrfCQ1948MX8',
                'en': 'https://forms.gle/aKiEVGmvXb6wAvsJ7',
                'de': 'https://forms.gle/YDwc5TcCebQ3oUvS6',
                'es': 'https://forms.gle/TcJ5x242WwPunD8X8'
            };
            renderLockSettings();
            syncFutureDueToggle();
            var feedbackEl = document.getElementById('feedbackLink');
            if (feedbackEl) feedbackEl.setAttribute('href', FEEDBACK_LINKS[lang] || FEEDBACK_LINKS['pt-BR']);

            var ATTR_MAP = [
                ['#btnPrivacyToggle', 'ttPrivacy', true], ['#btnRecoveryTop', 'ttRefresh', true], ['#btnMoreMenu', 'ttMore', true],
                ['#btnPrevMonth', 'ttPrevMonth', true], ['#btnNextMonth', 'ttNextMonth', true], ['#btnOpenMonthPicker', 'ttPickMonth', true],
                ['#btnToggleInitialSign', 'ttToggleSign', true], ['#pickerPrevYear', 'ttPrevYear', false], ['#pickerNextYear', 'ttNextYear', false],
                ['.bottom-nav', 'ttMainNav', false],
                ['#panel-invest', 'navInvest', false], ['#panel-expenses', 'navExpenses', false], ['#panel-overview', 'navOverview', false],
                ['#panel-income', 'navIncome', false], ['#panel-wealth', 'navWealth', false],
                ['#settingsModal', 'settingsModalTitle', false], ['#monthPickerModal', 'monthPickerTitle', false],
                ['#editEntityModal', 'editModalDefault', false], ['#clearAllModal', 'clearModalTitle', false],
                ['#embedExportModal', 'embedExportTitle', false]
            ];
            for (var am = 0; am < ATTR_MAP.length; am++) {
                var amEl = document.querySelector(ATTR_MAP[am][0]);
                if (amEl) {
                    var amTxt = t(ATTR_MAP[am][1]);
                    amEl.setAttribute('aria-label', amTxt);
                    if (ATTR_MAP[am][2]) amEl.setAttribute('title', amTxt);
                }
            }
            var closeBtns = document.querySelectorAll('[data-close-modal].mini-action-btn');
            for (var cb = 0; cb < closeBtns.length; cb++) closeBtns[cb].setAttribute('aria-label', t('ttClose'));
            var numPh = ['invDividendInput', 'incomeAmountInput', 'initialBalanceInput'];
            for (var np = 0; np < numPh.length; np++) {
                var npEl = document.getElementById(numPh[np]);
                if (npEl) npEl.setAttribute('placeholder', '0' + decSep() + '00');
            }

            var previewVal = document.getElementById('settingsCurrencyPreviewValue');
            if (previewVal) previewVal.textContent = sym + ' 1' + thouSep() + '250' + decSep() + '00';
        }

        // =====================================================================
        // CALCULOS CONSOLIDADOS DO MES E CARTEIRA
        // =====================================================================
        // Cotas em vigor num mês: zero antes do mês em que o ativo foi incluído
        function quotasInMonth(inv, ym) {
            if (!inv) return 0;
            if (!isValidYYYYMM(ym)) return getTotalQuotas(inv);
            var start = isValidYYYYMM(inv.startMonth) ? inv.startMonth : ym;
            if (compareYYYYMM(ym, start) < 0) return 0;
            var later = 0;
            var lots = Array.isArray(inv.lots) ? inv.lots : [];
            for (var i = 0; i < lots.length; i++) {
                if (compareYYYYMM(lots[i].month, ym) > 0) later += safeNum(lots[i].qty, 0, 0);
            }
            return Math.max(0, Number((getTotalQuotas(inv) - later).toFixed(4)));
        }

        function parsePayDay(v) { var d = parseInt(v, 10); return d >= 1 && d <= 31 ? d : null; }
        function isDividendCounted(inv, ym) { return isTxCounted({ recurring: true, dueDay: inv.payDay, overrides: inv.overrides }, ym); }

        // com mês: só o que já conta naquele mês; sem mês: o valor mensal esperado
        function getMonthlyDividendsTotal(ym) {
            var total = 0;
            for (var i = 0; i < appState.investments.length; i++) {
                var inv = appState.investments[i];
                if (ym && !isDividendCounted(inv, ym)) continue;
                var q = ym ? quotasInMonth(inv, ym) : getTotalQuotas(inv);
                total += q * safeNum(inv.dividendPerShare, 0, 0);
            }
            return Number(total.toFixed(2));
        }

        function getDividendsFormulaText(ym) {
            if (!appState.investments.length) return t('noAssetsCount');
            var parts = [];
            for (var i = 0; i < appState.investments.length; i++) {
                var inv = appState.investments[i];
                if (ym && !isDividendCounted(inv, ym)) continue;
                var q = ym ? quotasInMonth(inv, ym) : getTotalQuotas(inv);
                if (q > 0) {
                    parts.push(inv.name + ' (' + formatQty(q) + ')');
                }
            }
            return parts.length ? parts.join(' \u2022 ') : t('noAssetsCount');
        }

        // Dia efetivo de ativacao: 30 e 31 valem como o ultimo dia do mes
        function syncFutureDueToggle() {
            var el = document.getElementById('futureDueToggle');
            if (!el) return;
            el.classList.toggle('is-on', Boolean(appState.dueDayFuture));
            el.setAttribute('aria-pressed', String(Boolean(appState.dueDayFuture)));
        }

        function readDueDay(inputId) {
            var el = document.getElementById(inputId);
            var n = el ? parseInt(el.value, 10) : NaN;
            return (isNaN(n) || n < 1) ? null : Math.min(31, n);
        }

        function lastDayOfMonth(ym) {
            var parts = ym.split('-');
            return new Date(parseInt(parts[0], 10), parseInt(parts[1], 10), 0).getDate();
        }

        function effectiveDueDay(tx, ym) {
            if (!tx.dueDay) return null;
            var last = lastDayOfMonth(ym);
            return tx.dueDay >= 30 ? last : Math.min(tx.dueDay, last);
        }

        // Receita/despesa fixa so entra nos totais quando "caiu": regra manual do mes ou dia de ativacao (mes atual)
        function isTxCounted(tx, ym) {
            if (tx.overrides && typeof tx.overrides[ym] === 'boolean') return tx.overrides[ym];
            if (!tx.recurring) return true;
            if (!tx.dueDay) return true;
            var today = getTodayYYYYMM();
            if (ym === today) return new Date().getDate() >= effectiveDueDay(tx, ym);
            if (ym > today && appState.dueDayFuture) return false;
            return true;
        }

        function isTransactionActiveInMonth(tx, targetYm) {
            if (!tx || !isValidYYYYMM(tx.month) || !isValidYYYYMM(targetYm)) return false;
            if (Array.isArray(tx.excludedMonths) && tx.excludedMonths.indexOf(targetYm) > -1) return false;
            if (tx.recurring) {
                return compareYYYYMM(tx.month, targetYm) <= 0;
            }
            return tx.month === targetYm;
        }

        function getMonthSummary(targetYm) {
            var ym = isValidYYYYMM(targetYm) ? targetYm : appState.currentMonth;
            var expenses = [];
            var incomes = [];
            var pendingExpenses = [];
            var pendingIncomes = [];
            var expenseTotal = 0;
            var manualIncomeTotal = 0;

            for (var i = 0; i < appState.transactions.length; i++) {
                var tx = appState.transactions[i];
                if (!isTransactionActiveInMonth(tx, ym)) continue;

                var clone = {
                    order: i,
                    id: tx.id,
                    type: tx.type,
                    description: tx.description,
                    amount: tx.amount,
                    category: tx.category,
                    month: tx.month,
                    recurring: tx.recurring,
                    installmentGroupId: tx.installmentGroupId,
                    installmentIndex: tx.installmentIndex,
                    totalInstallments: tx.totalInstallments,
                    dueDay: tx.recurring ? (tx.dueDay || null) : null,
                    date: tx.date || null,
                    payment: tx.payment || 'cash',
                    cardId: tx.cardId || null,
                    cardName: tx.cardName || '',
                    counted: isTxCounted(tx, ym),
                    activeInstallment: (tx.totalInstallments && tx.totalInstallments > 1 && tx.installmentIndex)
                        ? (tx.installmentIndex + '/' + tx.totalInstallments)
                        : null
                };

                if (tx.type === 'income') {
                    if (clone.counted) {
                        incomes.push(clone);
                        manualIncomeTotal += safeNum(tx.amount, 0, 0);
                    } else {
                        pendingIncomes.push(clone);
                    }
                } else {
                    if (clone.counted) {
                        expenses.push(clone);
                        expenseTotal += safeNum(tx.amount, 0, 0);
                    } else {
                        pendingExpenses.push(clone);
                    }
                }
            }

            var dividends = getMonthlyDividendsTotal(ym);
            var totalIncome = Number((manualIncomeTotal + dividends).toFixed(2));
            expenseTotal = Number(expenseTotal.toFixed(2));
            var balance = Number((totalIncome - expenseTotal).toFixed(2));

            return {
                month: ym,
                expenses: expenses,
                incomes: incomes,
                pendingExpenses: pendingExpenses,
                pendingIncomes: pendingIncomes,
                dividends: dividends,
                income: totalIncome,
                expense: expenseTotal,
                balance: balance
            };
        }

        function getAccumulatedWealthUntil(targetYm) {
            var initBal = safeNum(appState.initialBalance, 0);
            var initMonth = (initBal !== 0 && isValidYYYYMM(appState.initialBalanceMonth)) ? appState.initialBalanceMonth : null;
            var startRef = null;
            function consider(m) {
                if (isValidYYYYMM(m) && (startRef === null || compareYYYYMM(m, startRef) < 0)) startRef = m;
            }
            for (var i = 0; i < appState.transactions.length; i++) consider(appState.transactions[i].month);
            for (var v = 0; v < appState.investments.length; v++) consider(appState.investments[v].startMonth);
            consider(initMonth);

            // Antes do primeiro mês de uso, tudo fica zerado
            if (startRef !== null && compareYYYYMM(targetYm, startRef) < 0) {
                return { initialBalance: 0, monthsAccumulated: 0, grandTotal: 0 };
            }
            if (startRef === null) startRef = targetYm;

            var cursor = startRef;
            var monthsAccum = 0;
            var count = 0;
            while (compareYYYYMM(cursor, targetYm) <= 0 && count < 240) {
                var sum = getMonthSummary(cursor);
                monthsAccum += sum.balance;
                cursor = addMonths(cursor, 1);
                count++;
            }

            monthsAccum = Number(monthsAccum.toFixed(2));
            var initApplies = initMonth ? compareYYYYMM(targetYm, initMonth) >= 0 : true;
            var initShown = initApplies ? initBal : 0;
            var grandTotal = Number((initShown + monthsAccum).toFixed(2));

            return {
                initialBalance: initShown,
                monthsAccumulated: monthsAccum,
                grandTotal: grandTotal
            };
        }

        function buildHistorySeries(rangeKey) {
            var count = 6;
            if (rangeKey === '1M') count = 1;
            else if (rangeKey === '3M') count = 3;
            else if (rangeKey === '6M') count = 6;
            else if (rangeKey === '1Y') count = 12;
            else if (rangeKey === 'ALL') count = 24;

            var points = [];
            var totalInc = 0;
            var totalExp = 0;
            var totalBal = 0;

            for (var i = count - 1; i >= 0; i--) {
                var ym = addMonths(appState.currentMonth, -i);
                var s = getMonthSummary(ym);
                points.push({
                    ym: ym,
                    label: formatMonthMMYYYY(ym),
                    income: s.income,
                    expense: s.expense,
                    balance: s.balance
                });
                totalInc += s.income;
                totalExp += s.expense;
                totalBal += s.balance;
            }

            return {
                points: points,
                totalIncome: Number(totalInc.toFixed(2)),
                totalExpense: Number(totalExp.toFixed(2)),
                totalBalance: Number(totalBal.toFixed(2))
            };
        }

        /* ===== Uso diário: atalhos, fatura atual e contas a vencer ===== */
        function box(id, parent, after) {
            var el = document.getElementById(id);
            if (!el && parent) { el = document.createElement('div'); el.id = id; parent.insertBefore(el, after ? after.nextSibling : parent.firstChild); }
            return el;
        }
        function summaryLine(name, sub, value) {
            return '<div class="sum-line"><span><strong>' + escapeHtml(name) + '</strong><small>' + escapeHtml(sub) + '</small></span><b>' + formatBRL(value) + '</b></div>';
        }
        var openSum = {};
        function sumCard(key, title, total, lines) {
            return '<details class="card sum-card" data-sum="' + key + '"' + (openSum[key] ? ' open' : '') + '><summary><h2 class="card-title">' + escapeHtml(title) + '</h2><b>' + formatBRL(total) + '</b></summary>' + lines + '</details>';
        }
        document.addEventListener('toggle', function (ev) {
            var key = ev.target.getAttribute && ev.target.getAttribute('data-sum');
            if (key) openSum[key] = ev.target.open;
        }, true);
        function monthExpenses(ym) { var m = getMonthSummary(ym); return m.expenses.concat(m.pendingExpenses); }
        function renderDaily() {
            var input = document.getElementById('quickMessageInput');
            if (input) {
                var seen = {};
                appState.transactions.forEach(function (x, i) {
                    if (x.type !== 'expense' || x.totalInstallments > 1) return;
                    var k = normDesc(x.description), o = seen[k] || (seen[k] = { n: 0 });
                    o.n++; o.name = x.description; o.last = i;
                });
                var top = Object.keys(seen).map(function (k) { return seen[k]; }).filter(function (o) { return o.n >= 2; })
                    .sort(function (a, b) { return b.n - a.n || b.last - a.last; }).slice(0, 4);
                var chips = box('freqChips', input.parentNode, input);
                chips.setAttribute('role', 'group'); chips.setAttribute('aria-label', t('freqLabel'));
                chips.innerHTML = top.map(function (o) { return '<button type="button" class="freq-chip" data-name="' + escapeHtml(o.name) + '">+ ' + escapeHtml(o.name) + '</button>'; }).join('');
            }
            var panel = document.getElementById('panel-overview');
            if (!panel) return;
            var wrap = box('dailyCards', panel, panel.firstElementChild), today = new Date();
            today.setHours(0, 0, 0, 0);
            var pad = function (n) { return ('0' + n).slice(-2); };
            var iso = today.getFullYear() + '-' + pad(today.getMonth() + 1) + '-' + pad(today.getDate()), html = '';
            var billTotal = 0, bills = (appState.cards || []).map(function (card) {
                var ym = placeEntry(iso, 'credit', card), p = ym.split('-');
                var total = monthExpenses(ym).reduce(function (a, x) { return x.cardId === card.id ? a + x.amount : a; }, 0);
                var day = Math.min(card.closeDay, new Date(+p[0], +p[1], 0).getDate());
                billTotal += total;
                return total ? summaryLine(card.name, t('billCloses', { d: fmtEntryDate(ym + '-' + pad(day), false) }), total) : '';
            }).join('');
            if (bills) html += sumCard('bill', t('billTitle'), billTotal, bills);
            var due = [];
            [iso.slice(0, 7), addMonths(iso.slice(0, 7), 1)].forEach(function (ym) {
                monthExpenses(ym).forEach(function (x) {
                    if (!x.recurring || !x.dueDay) return;
                    var date = ym + '-' + pad(effectiveDueDay(x, ym)), p = date.split('-');
                    var days = Math.round((new Date(+p[0], +p[1] - 1, +p[2]) - today) / 864e5);
                    if (days >= 0 && days <= 7) due.push({ x: x, date: date, days: days });
                });
            });
            due.sort(function (a, b) { return a.days - b.days; });
            if (due.length) html += sumCard('due', t('dueTitle'), due.reduce(function (a, d) { return a + d.x.amount; }, 0), due.map(function (d) {
                var when = d.days === 0 ? t('dueToday') : d.days === 1 ? t('dueTomorrow') : t('dueIn', { n: d.days });
                return summaryLine(d.x.description, when + ' · ' + fmtEntryDate(d.date, false), d.x.amount);
            }).join(''));
            wrap.innerHTML = html;
        }
        document.addEventListener('click', function (ev) {
            var chip = ev.target.closest('.freq-chip'), input = document.getElementById('quickMessageInput');
            if (!chip || !input) return;
            var before = input.value.trim().replace(/;$/, '');
            input.value = (before ? before + '; ' : '') + chip.getAttribute('data-name') + ' ';
            input.focus();
            input.dispatchEvent(new Event('input', { bubbles: true }));
        });

        function removeTransactionById(id) {
            var target = null;
            for (var i = 0; i < appState.transactions.length; i++) {
                if (appState.transactions[i].id === id) {
                    target = appState.transactions[i];
                    break;
                }
            }
            if (!target) return;

            var before = appState.transactions.slice();

            if (target.installmentGroupId) {
                appState.transactions = appState.transactions.filter(function (tx) {
                    return tx.installmentGroupId !== target.installmentGroupId;
                });
            } else {
                appState.transactions = appState.transactions.filter(function (tx) {
                    return tx.id !== id;
                });
            }
            showUndo(before.map(function (tx, idx) { return { tx: tx, i: idx }; }).filter(function (r) { return appState.transactions.indexOf(r.tx) < 0; }));
        }

        // =====================================================================
        // NAVEGACAO E RENDERIZACAO DAS 5 ABAS
        // =====================================================================
        function switchTab(tabName) {
            var targetTab = TAB_ORDER.indexOf(tabName) > -1 ? tabName : 'overview';
            appState.activeTab = targetTab;

            var panels = document.querySelectorAll('.tab-panel');
            for (var i = 0; i < panels.length; i++) {
                var p = panels[i];
                var isTarget = p.id === 'panel-' + targetTab;
                p.classList.toggle('is-active', isTarget);
                p.style.display = isTarget ? 'block' : 'none';
            }

            var btns = document.querySelectorAll('.nav-tab-btn');
            for (var b = 0; b < btns.length; b++) {
                btns[b].classList.toggle('is-active', btns[b].getAttribute('data-tab') === targetTab);
            }
        }

        /* ===== Investir: cadastro recolhido e histórico de dividendos ===== */
        var invFormOpen = false, invStart = '', divRange = '6M';
        function renderInvestExtras() {
            var has = appState.investments.length > 0, card = document.getElementById('invAddCard'), btn = document.getElementById('invNewBtn');
            document.body.classList.toggle('has-inv', has);
            btn.hidden = !has;
            card.hidden = has && !invFormOpen;
            // sem ativos: boas-vindas até a pessoa escolher por onde começar
            if (has) invStart = '';
            document.getElementById('panel-invest').setAttribute('data-start', has ? '' : invStart || 'welcome');
            btn.setAttribute('aria-expanded', String(!card.hidden));
            var ranges = { '1M': 1, '3M': 3, '6M': 6, '1Y': 12, 'ALL': 24 }, count = ranges[divRange], months = [];
            for (var k = count - 1; k >= 0; k--) {
                var ym = addMonths(appState.currentMonth, -k);
                months.push({ ym: ym, v: getMonthlyDividendsTotal(ym) });
            }
            var box = document.getElementById('divHistoryCard');
            // o cartão aparece se houver dividendos em qualquer período (até 24 meses)
            var any = false;
            for (var j = 0; j < 24 && !any; j++) any = getMonthlyDividendsTotal(addMonths(appState.currentMonth, -j)) > 0;
            box.hidden = !any;
            if (!any) return;
            var max = Math.max.apply(null, months.map(function (m) { return m.v; })) || 1;
            var total = months.reduce(function (sum, m) { return sum + m.v; }, 0), many = count > 6, step = Math.ceil(count / 6);
            var pills = Object.keys(ranges).map(function (r) {
                return '<button type="button" class="range-pill' + (r === divRange ? ' is-active' : '') + '" data-div-range="' + r + '" aria-pressed="' + (r === divRange) + '">' + escapeHtml(t('range' + r)) + '</button>';
            }).join('');
            box.innerHTML = '<h2 class="card-title">' + escapeHtml(t('divHistory')) + '</h2>' +
                '<div class="range-pills div-pills">' + pills + '</div>' +
                '<div class="div-total"><span>' + escapeHtml(t('divTotal')) + '</span><b>' + formatBRL(total) + '</b></div>' +
                '<div class="div-bars' + (many ? ' is-dense' : '') + '" style="grid-template-columns:repeat(' + count + ', minmax(0, 1fr))">' + months.map(function (m, i) {
                    var label = (count - 1 - i) % step ? '' : m.ym.slice(5) + '/' + m.ym.slice(2, 4);
                    return '<div title="' + escapeHtml(formatMonthMMYYYY(m.ym) + ': ' + formatBRL(m.v)) + '"><span>' + (!many && m.v ? formatBRL(m.v).replace('R$', '').trim() : '') + '</span><i style="height:' + Math.round(m.v / max * 64) + 'px"></i><small>' + label + '</small></div>';
                }).join('') + '</div>';
        }
        document.addEventListener('click', function (ev) {
            var pill = ev.target.closest('[data-div-range]');
            if (!pill) return;
            divRange = pill.getAttribute('data-div-range');
            renderInvestExtras();
        });
        document.addEventListener('click', function (ev) {
            var start = ev.target.closest('[data-inv-start]');
            if (!start) return;
            invStart = start.getAttribute('data-inv-start');
            renderInvestExtras();
            if (invStart === 'add') document.getElementById('invTickerInput').focus();
            else if (invStart === 'init') {
                var toggle = document.getElementById('initPortfolioToggle');
                if (toggle.getAttribute('aria-expanded') !== 'true') toggle.click();
                document.getElementById('initPortfolioCard').scrollIntoView({ block: 'start' });
                toggle.focus({ preventScroll: true });
            }
        });
        document.addEventListener('click', function (ev) {
            if (!ev.target.closest('#invNewBtn')) return;
            invFormOpen = !invFormOpen;
            renderInvestExtras();
            if (invFormOpen) document.getElementById('invTickerInput').focus();
        });

        function renderInvestTab() {
            renderInvestExtras();
            var monthlyTotal = getMonthlyDividendsTotal();
            var totalQuotas = 0;
            var totalInit = 0;
            var totalBought = 0;

            for (var i = 0; i < appState.investments.length; i++) {
                var inv = appState.investments[i];
                totalInit += safeNum(inv.initialQuantity, 0, 0);
                totalBought += safeNum(inv.purchasedQuantity, 0, 0);
                totalQuotas += getTotalQuotas(inv);
            }

            var count = appState.investments.length;
            document.getElementById('invHeroAssetsCount').textContent = count + ' ' + t(count === 1 ? 'assetOne' : 'assetMany');
            document.getElementById('invHeroMonthlyTotal').textContent = '+ ' + formatBRL(monthlyTotal);
            document.getElementById('invHeroTotalQuotas').textContent = formatQty(totalQuotas);
            document.getElementById('invHeroQuotasSplit').textContent = t('quotasSplitFmt', { init: formatQty(totalInit), bought: formatQty(totalBought) });
            document.getElementById('invHeroAnnualProj').textContent = '+ ' + formatBRL(monthlyTotal * 12);
            document.getElementById('invInitialQuotasBadge').textContent = t('initQuotasBadgeFmt', { init: formatQty(totalInit) });
            document.getElementById('invFormMonthlyBadge').textContent = '+ ' + formatBRL(monthlyTotal) + t('perMonthSuffix');

            var listBox = document.getElementById('investmentsListContainer');
            if (!listBox) return;

            if (!count) {
                listBox.innerHTML = '<div class="empty-box">' + escapeHtml(t('invEmptyList')) + '</div>';
                return;
            }

            var html = '';
            for (var k = 0; k < appState.investments.length; k++) {
                var item = appState.investments[k];
                var qTot = getTotalQuotas(item);
                var monthlyGain = qTot * safeNum(item.dividendPerShare, 0);
                var tags = (item.initialQuantity > 0 ? '<span class="badge badge-indigo">' + escapeHtml(t('invInitTagFmt', { q: formatQty(item.initialQuantity) })) + '</span>' : '') +
                    (item.purchasedQuantity > 0 ? '<span class="badge badge-teal">' + escapeHtml(t('invBoughtTagFmt', { q: formatQty(item.purchasedQuantity) })) + '</span>' : '');
                html += '<div class="list-item-card row-compact">' +
                    '<button type="button" class="item-summary" data-item="' + escapeHtml(item.id) + '" aria-expanded="' + Boolean(openItems[item.id]) + '">' +
                        '<span class="item-ico inv-ico" aria-hidden="true">' + escapeHtml(item.name.charAt(0)) + '</span>' +
                        '<span class="item-text"><strong>' + escapeHtml(item.name) + '</strong><small>' + escapeHtml(t('invQty', { q: formatQty(qTot) }) + (item.payDay ? ' · ' + t('badgeDay', { d: item.payDay }) : '') +
                            (isDividendCounted(item, appState.currentMonth) ? '' : ' · ' + t('pendingShort'))) + '</small></span>' +
                        '<b style="color:var(--pos-text);">+ ' + formatBRL(monthlyGain) + '</b></button>' +
                    '<div class="item-meta">' +
                        '<div class="item-sub">' + escapeHtml(t('invQuotaLineFmt', { tot: formatQty(qTot), val: formatBRL(item.dividendPerShare) })) + '</div>' +
                        (tags ? '<div style="display:flex; gap:5px; flex-wrap:wrap; margin-top:5px;">' + tags + '</div>' : '') +
                    '</div>' +
                    '<div class="item-right">' +
                        countedToggleHtml({ id: item.id, counted: isDividendCounted(item, appState.currentMonth) }).replace('data-action="toggle-counted"', 'data-action="toggle-inv-counted"') +
                        '<button type="button" class="mini-action-btn" data-action="edit-inv" data-id="' + escapeHtml(item.id) + '" title="' + escapeHtml(t('ttEdit')) + '">' + SVG_ICONS.edit + '</button>' +
                        '<button type="button" class="mini-action-btn" data-action="del-inv" data-id="' + escapeHtml(item.id) + '" title="' + escapeHtml(t('ttDelete')) + '">' + SVG_ICONS.close + '</button>' +
                    '</div>' +
                '</div>';
            }
            listBox.innerHTML = html;
        }

        function dueBadgeHtml(item) {
            if (!item.recurring || !item.dueDay) return '';
            var label = item.dueDay >= 30 ? t('badgeLastDay') : t('badgeDay', { d: item.dueDay });
            return '<span class="badge badge-slate">' + escapeHtml(label) + '</span>';
        }

        function countedToggleHtml(item) {
            var on = item.counted;
            return '<button type="button" data-action="toggle-counted" data-id="' + escapeHtml(item.id) + '" role="switch" aria-checked="' + String(on) + '" title="' + escapeHtml(t('ttToggleCounted')) + '" class="count-toggle ' + (on ? 'is-on' : 'is-off') + '">' +
                '<span>' + escapeHtml(on ? t('badgeCounted') : t('badgePending')) + '</span><span class="count-toggle-sw" aria-hidden="true"></span></button>';
        }


        /* ===== Importar fatura do cartão (.csv / .xlsx) ===== */
        var invRows = [];
        function parseCsv(text) {
            var first = text.split(/\r?\n/)[0], d = [';', '\t', ','].sort(function (a, b) { return first.split(b).length - first.split(a).length; })[0];
            var rows = [], row = [], cell = '', q = false;
            for (var i = 0; i < text.length; i++) {
                var c = text[i];
                if (q) { if (c === '"' && text[i + 1] === '"') { cell += c; i++; } else if (c === '"') q = false; else cell += c; }
                else if (c === '"') q = true;
                else if (c === d) { row.push(cell); cell = ''; }
                else if (c === '\n') { row.push(cell); rows.push(row); row = []; cell = ''; }
                else if (c !== '\r') cell += c;
            }
            row.push(cell); rows.push(row); return rows;
        }
        async function parseXlsx(buf) {
            var v = new DataView(buf), u = new Uint8Array(buf), dec = new TextDecoder(), e = buf.byteLength - 22, files = {};
            while (e > 0 && v.getUint32(e, true) !== 0x06054b50) e--;
            var p = v.getUint32(e + 16, true);
            for (var n = v.getUint16(e + 10, true); n > 0; n--) {
                var len = v.getUint16(p + 28, true), off = v.getUint32(p + 42, true);
                files[dec.decode(u.subarray(p + 46, p + 46 + len))] = { m: v.getUint16(p + 10, true), s: v.getUint32(p + 20, true), o: off };
                p += 46 + len + v.getUint16(p + 30, true) + v.getUint16(p + 32, true);
            }
            async function xml(name) {
                var f = files[name]; if (!f) return null;
                var start = f.o + 30 + v.getUint16(f.o + 26, true) + v.getUint16(f.o + 28, true), data = u.slice(start, start + f.s);
                if (f.m === 8) {
                    var reader = new Blob([data]).stream().pipeThrough(new DecompressionStream('deflate-raw')).getReader(), chunks = [], total = 0, part;
                    while (!(part = await reader.read()).done) {
                        total += part.value.length;
                        if (total > 15 * 1024 * 1024) throw new Error('big');
                        chunks.push(part.value);
                    }
                    data = await new Blob(chunks).arrayBuffer();
                }
                return new DOMParser().parseFromString(dec.decode(data), 'application/xml');
            }
            var ss = await xml('xl/sharedStrings.xml'), strings = ss ? Array.from(ss.getElementsByTagName('si'), function (s) { return s.textContent; }) : [];
            var sheet = await xml(Object.keys(files).filter(function (k) { return /^xl\/worksheets\/[^\/]+\.xml$/.test(k); }).sort()[0]);
            return Array.from(sheet.getElementsByTagName('row'), function (r) {
                var out = [];
                Array.from(r.getElementsByTagName('c')).forEach(function (c) {
                    var col = 0; (c.getAttribute('r') || '').replace(/\d/g, '').split('').forEach(function (l) { col = col * 26 + l.charCodeAt(0) - 64; });
                    var val = c.getElementsByTagName('v')[0], t2 = c.getAttribute('t'), x = val ? val.textContent : c.textContent;
                    out[col ? col - 1 : out.length] = t2 === 's' ? strings[+x] : (!t2 || t2 === 'n') && x !== '' ? Number(x) : x;
                });
                return out;
            });
        }
        function invAmount(x) {
            if (typeof x === 'number') return x;
            var s = String(x || '').replace(/[^\d.,-]/g, ''), i = Math.max(s.lastIndexOf(','), s.lastIndexOf('.'));
            if (i > -1 && s.length - i <= 3) s = s.slice(0, i).replace(/[.,]/g, '') + '.' + s.slice(i + 1); else s = s.replace(/[.,]/g, '');
            return parseFloat(s);
        }
        function invDate(x) {
            if (typeof x === 'number') return x > 20000 && x < 80000 ? new Date(Math.round((x - 25569) * 864e5)).toISOString().slice(0, 10) : '';
            var s = String(x || '').trim(), m = s.match(/^(\d{4})-(\d\d)-(\d\d)/), iso = '';
            if (m) iso = m[1] + '-' + m[2] + '-' + m[3];
            else if ((m = s.match(/^(\d{1,2})\/(\d{1,2})\/(\d{2,4})/))) iso = (m[3].length === 2 ? '20' + m[3] : m[3]) + '-' + ('0' + m[2]).slice(-2) + '-' + ('0' + m[1]).slice(-2);
            return isISODateStr(iso) ? iso : '';
        }
        function readInvoiceRows(rows) {
            var norm = function (c) { return String(c || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''); };
            var cd = -1, cn = -1, cv = -1, start = 0;
            for (var i = 0; i < rows.length && cv < 0; i++) {
                var h = Array.from(rows[i] || [], norm), find = function (re) { return h.findIndex(function (c) { return re.test(c); }); };
                var d = find(/^(data|date|fecha)/), n = find(/title|descri|estabelec|historico|lancamento|merchant/), a = find(/valor|amount|importe|monto/);
                if (d > -1 && n > -1 && a > -1) { cd = d; cn = n; cv = a; start = i + 1; }
            }
            if (cv < 0) return [];
            var list = rows.slice(start).map(function (r) {
                return { date: invDate(r[cd]), name: sanitizePlainText(r[cn], 60), amount: invAmount(r[cv]) };
            }).filter(function (r) { return r.date && r.name && r.amount; });
            var sign = list.filter(function (r) { return r.amount < 0; }).length > list.length / 2 ? -1 : 1;
            return list.map(function (r) { r.amount = Math.round(r.amount * sign * 100) / 100; return r; }).filter(function (r) { return r.amount > 0; });
        }
        // nomes como aparecem na fatura -> nome comum (a ordem importa)
        var MERCHANTS = [
            [/uber\s*\*?\s*eats/, 'Uber Eats'], [/uber/, 'Uber'], [/^99\s?\*|\b99\s?(app|pop|taxi|tecnologia|ride)/, '99'],
            [/i\s?food|^ifd\s?\*/, 'iFood'], [/rappi/, 'Rappi'], [/z[eé]\s?delivery/, 'Zé Delivery'],
            [/netflix/, 'Netflix'], [/spotify/, 'Spotify'], [/youtube/, 'YouTube'], [/google\s*\*?\s*one/, 'Google One'],
            [/disney/, 'Disney+'], [/hbo\s?max|hbomax/, 'Max'], [/amazon\s*prime|prime\s*video|amazonprime/, 'Amazon Prime'], [/amazon|amzn/, 'Amazon'],
            [/mercado\s?livre|meli\s?\*/, 'Mercado Livre'], [/shopee/, 'Shopee'], [/ali\s?express/, 'AliExpress'], [/shein/, 'Shein'],
            [/apple\.com|apple\s*\*/, 'Apple'], [/steam(games|\s*purchase|\b)/, 'Steam'], [/playstation/, 'PlayStation'], [/xbox/, 'Xbox'], [/airbnb/, 'Airbnb']
        ];
        function cleanMerchant(raw) {
            var low = String(raw).toLowerCase().trim();
            for (var i = 0; i < MERCHANTS.length; i++) if (MERCHANTS[i][0].test(low)) return MERCHANTS[i][1];
            var name = String(raw).replace(/^\s*(dl|pg|pag|mp|ec|ifd|sumup|stone|pagseguro|mercadopago|picpay)\s*\*\s*/i, '').replace(/\s{2,}/g, ' ').trim() || String(raw);
            if (name === name.toUpperCase()) name = name.toLowerCase().replace(/(^|\s)\S/g, function (l) { return l.toUpperCase(); });
            return name;
        }
        function invParcel(name) {
            var m = name.match(/[\s\-–]*\(?(?:parcela\s*)?\b(\d{1,3})\s*(?:\/|de)\s*(\d{1,3})\)?\s*$/i), k = m ? +m[1] : 0, n = m ? +m[2] : 0;
            if (!m || k < 1 || k > n || n < 2 || n > 120 || !m.index) return { name: name, k: 0, n: 0 };
            return { name: name.slice(0, m.index).trim(), k: k, n: n };
        }
        function invExists(r, pc, month) {
            var ref = normDesc(pc.name), clean = normDesc(cleanMerchant(pc.name));
            return appState.transactions.some(function (x) {
                var d = normDesc(x.description), same = x.importRef === ref || d === ref || d === clean;
                if (pc.n) return same && x.totalInstallments === pc.n && x.installmentIndex === pc.k && x.month === month && Math.abs(x.amount - r.amount) < 0.06;
                return same && x.date === r.date && x.amount === r.amount;
            });
        }
        function showInvoiceReview() {
            var opener = document.activeElement;
            var old = document.getElementById('invoiceModal'); if (old) old.remove();
            var el = document.createElement('div'); el.id = 'invoiceModal'; el.className = 'modal-backdrop';
            el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-labelledby', 'invTitle');
            var cards = (appState.cards || []).map(function (c) { return '<option value="' + escapeHtml(c.id) + '">' + escapeHtml(c.name) + '</option>'; }).join('');
            el.innerHTML = '<div class="modal-card inv-sheet"><h3 id="invTitle">' + escapeHtml(t('invReview')) + '</h3>' +
                '<div class="inv-head"><label class="field-label">' + escapeHtml(t('invCardLabel')) + '<select id="invCard" class="input-control">' + cards + '<option value="">' + escapeHtml(t('payCredit')) + '</option></select></label>' +
                '<label class="field-label">' + escapeHtml(t('invMonth')) + '<input type="month" id="invMonth" class="input-control" value="' + escapeHtml(appState.currentMonth) + '"></label></div>' +
                '<div class="inv-list">' + invRows.map(function (r, i) {
                    var pc = invParcel(r.name), name = cleanMerchant(pc.name), dup = invExists(r, pc, appState.currentMonth), cat = detectCategory(name);
                    var opts = Object.keys(CATEGORIES).map(function (c) { return '<option value="' + escapeHtml(c) + '"' + (c === cat ? ' selected' : '') + '>' + escapeHtml(translateCategory(c)) + '</option>'; }).join('');
                    return '<div class="inv-row"><input type="checkbox" value="' + i + '" aria-label="' + escapeHtml(name) + '"' + (dup ? '' : ' checked') + '>' +
                        '<input type="text" class="input-control inv-name" maxlength="60" data-i="' + i + '" value="' + escapeHtml(name) + '" aria-label="' + escapeHtml(t('invName')) + '">' +
                        '<small>' + escapeHtml(r.name) + ' · ' + fmtEntryDate(r.date, true) + (dup ? ' · ' + t('invDup') : '') + (pc.n ? ' · ' + t('invNext', { n: pc.n - pc.k }) : '') + '</small>' +
                        '<select class="input-control" data-i="' + i + '" data-auto="' + escapeHtml(cat) + '" aria-label="' + escapeHtml(t('invCat') + ' ' + name) + '">' + opts + '</select><b>' + formatBRL(r.amount) + '</b></div>';
                }).join('') + '</div><div class="inv-foot"><button type="button" id="invNo" class="btn btn-secondary">' + escapeHtml(t('invCancel')) + '</button><button type="button" id="invOk" class="btn btn-primary">' + escapeHtml(t('invOk')) + '</button></div></div>';
            // o nome editado sugere a categoria, enquanto a pessoa não escolher outra
            el.addEventListener('change', function (ev) {
                if (!ev.target.classList.contains('inv-name')) return;
                var sel = el.querySelector('select[data-i="' + ev.target.getAttribute('data-i') + '"]');
                if (sel.value !== sel.getAttribute('data-auto')) return;
                var cat = detectCategory(ev.target.value); sel.value = cat; sel.setAttribute('data-auto', cat);
            });
            document.body.appendChild(el);
            el.style.display = 'flex'; el.classList.add('is-open');
            var close = function () { el.remove(); if (opener && opener.focus) opener.focus(); };
            el.querySelector('#invNo').onclick = close;
            el.onkeydown = function (ev) {
                if (ev.key === 'Escape') { ev.stopPropagation(); close(); return; }
                if (ev.key !== 'Tab') return;
                var f = el.querySelectorAll('input, select, button'), first = f[0], last = f[f.length - 1];
                if (ev.shiftKey && document.activeElement === first) { ev.preventDefault(); last.focus(); }
                else if (!ev.shiftKey && document.activeElement === last) { ev.preventDefault(); first.focus(); }
            };
            el.querySelector('#invCard').focus();
            el.querySelector('#invOk').onclick = function () {
                var month = el.querySelector('#invMonth').value, card = cardById(el.querySelector('#invCard').value), count = 0;
                if (!month) { showToast(t('invNoMonth')); return; }
                el.querySelectorAll('.inv-row input[type="checkbox"]:checked').forEach(function (box) {
                    var r = invRows[+box.value], pc = invParcel(r.name), sel = el.querySelector('select[data-i="' + box.value + '"]');
                    var name = sanitizePlainText(el.querySelector('.inv-name[data-i="' + box.value + '"]').value, 60).trim() || cleanMerchant(pc.name);
                    if (sel.value !== sel.getAttribute('data-auto')) learnCategory(name, sel.value);
                    var grp = pc.n ? uid('grp') : null;
                    for (var p = pc.k; p <= pc.n; p++) {
                        var when = addMonths(month, p - pc.k);
                        if (pc.n && invExists(r, { name: pc.name, k: p, n: pc.n }, when)) continue;
                        var tx = sanitizeTransaction({ id: uid('tx'), type: 'expense', description: name, importRef: normDesc(pc.name), amount: r.amount, category: sel.value, month: when, date: r.date, payment: 'credit', cardId: card ? card.id : null, cardName: card ? card.name : '', recurring: false, installmentGroupId: grp, installmentIndex: pc.n ? p : null, totalInstallments: pc.n || null });
                        if (tx) { appState.transactions.push(tx); count++; }
                    }
                });
                el.remove(); saveState(); renderAll(); showToast(t('invDone', { n: count }));
            };
        }
        document.addEventListener('change', async function (ev) {
            var input = ev.target;
            if (input.id !== 'invoiceFile' || !input.files[0]) return;
            var file = input.files[0];
            try {
                if (file.size > 2 * 1024 * 1024) throw new Error('big');
                var buf = await file.arrayBuffer(), rows;
                if (/\.xlsx$/i.test(file.name)) rows = await parseXlsx(buf);
                else {
                    var text = new TextDecoder().decode(buf);
                    if (text.indexOf('\ufffd') > -1) text = new TextDecoder('windows-1252').decode(buf);
                    rows = parseCsv(text.replace(/^\ufeff/, ''));
                }
                if (rows.length > 3000) throw new Error('big');
                invRows = readInvoiceRows(rows);
                if (invRows.length) showInvoiceReview(); else showToast(t('invEmpty'));
            } catch (e) { showToast(t('invFail')); }
            input.value = '';
        });
        /* ===== Gorjetas: Ko-fi ou Pix ===== */
        document.addEventListener('click', function (ev) {
            if (ev.target.closest('#tipsBtn')) { ev.preventDefault(); openModal('tipsModal'); document.getElementById('pixBox').hidden = true; }
            if (ev.target.closest('#pixShow')) document.getElementById('pixBox').hidden = false;
            if (ev.target.closest('#pixCopy')) {
                var code = document.getElementById('pixCode'), ok = function () { showToast(t('pixDone')); };
                var fallback = function () { code.select(); if (document.execCommand('copy')) ok(); };
                if (navigator.clipboard) navigator.clipboard.writeText(code.value).then(ok, fallback); else fallback();
            }
        });

        /* ===== Lista compacta, "Mais opções" e "Desfazer" ===== */
        var CAT_ICONS = {"Alimentação": "<path d=\"M6 7h14l-2 9H8L6 3H3\"/><circle cx=\"9\" cy=\"20\" r=\"1\"/><circle cx=\"17\" cy=\"20\" r=\"1\"/>", "Transporte": "<path d=\"M4 17v-6l2-5h12l2 5v6H4zM4 11h16M7 17v3M17 17v3\"/>", "Moradia": "<path d=\"M3 11l9-8 9 8M5 10v11h14V10\"/>", "Saúde": "<path d=\"M12 5v14M5 12h14\"/>", "Lazer": "<path d=\"M7 4l13 8-13 8z\"/>", "Educação": "<path d=\"M2 8l10-5 10 5-10 5zM6 11v6c3 3 9 3 12 0v-6\"/>", "Compras": "<path d=\"M5 8h14l-1 13H6zM9 8V6a3 3 0 016 0v2\"/>", "Investimentos": "<path d=\"M3 17l6-6 4 4 8-9M15 6h6v6\"/>", "Outros": "<circle cx=\"5\" cy=\"12\" r=\"1.5\"/><circle cx=\"12\" cy=\"12\" r=\"1.5\"/><circle cx=\"19\" cy=\"12\" r=\"1.5\"/>"};
        var openItems = {};
        var INCOME_ICONS = {
            'Salário': '<path d="M3 7h18v12H3zM8 7V4h8v3M3 12h18"/>',
            'Freelance': '<path d="M4 5h16v11H4zM2 20h20"/>',
            'Extra': '<path d="M12 4v16M4 12h16"/>',
            'Outros': '<circle cx="5" cy="12" r="1.5"/><circle cx="12" cy="12" r="1.5"/><circle cx="19" cy="12" r="1.5"/>'
        };
        function compactRow(item, dim) {
            var isInc = item.type === 'income';
            var meta = isInc ? { color: '#059669' } : CATEGORIES[item.category] || CATEGORIES['Outros'], info = [translateCategory(item.category)];
            var icon = isInc ? INCOME_ICONS[item.category] || INCOME_ICONS['Outros'] : CAT_ICONS[item.category] || CAT_ICONS['Outros'];
            if (isInc && item.recurring) info.push(t('recurringBadge'));
            var card = item.cardId ? cardById(item.cardId) : null;
            if (item.payment === 'credit') info.push((card ? card.name : item.cardName) || t('payCredit'));
            if (item.activeInstallment) info.push(item.activeInstallment);
            if (dim) info.push(t('pendingShort'));
            return '<button type="button" class="item-summary" data-item="' + escapeHtml(item.id) + '" aria-expanded="' + Boolean(openItems[item.id]) + '">' +
                '<span class="item-ico" style="background:' + meta.color + '26; color:' + meta.color + ';"><svg viewBox="0 0 24 24" aria-hidden="true">' + icon + '</svg></span>' +
                '<span class="item-text"><strong>' + escapeHtml(item.description) + '</strong><small>' + escapeHtml(info.join(' · ')) + '</small></span>' +
                (isInc ? '<b style="color:var(--pos-text);">+ ' : '<b>\u2212 ') + formatBRL(item.amount) + '</b></button>';
        }
        function showUndo(removed) {
            var old = document.getElementById('undoBar'); if (old) old.remove();
            var bar = document.createElement('div'); bar.id = 'undoBar'; bar.className = 'undo-bar'; bar.setAttribute('role', 'status');
            var label = document.createElement('span'); label.textContent = t('entryDeleted');
            var btn = document.createElement('button'); btn.type = 'button'; btn.textContent = t('undoBtn');
            btn.onclick = function () {
                removed.forEach(function (r) { appState.transactions.splice(r.i, 0, r.tx); });
                bar.remove(); saveState(); renderAll();
            };
            bar.appendChild(label); bar.appendChild(btn); document.body.appendChild(bar);
            setTimeout(function () { bar.remove(); }, 6000);
        }
        document.addEventListener('click', function (ev) {
            var row = ev.target.closest('.item-summary');
            if (row) {
                var id = row.getAttribute('data-item');
                openItems[id] = !openItems[id];
                row.setAttribute('aria-expanded', String(openItems[id]));
            }
            var more = ev.target.closest('#quickMoreBtn, #incomeMoreBtn');
            if (more) {
                var open = more.closest('.card').classList.toggle('show-more');
                more.setAttribute('aria-expanded', String(open));
                more.setAttribute('data-i18n', open ? 'lessOpts' : 'moreOpts');
                more.textContent = t(open ? 'lessOpts' : 'moreOpts');
            }
        });

        function expenseItemHtml(item, dim) {
            var catMeta = CATEGORIES[item.category] || CATEGORIES['Outros'];
            var extraBadge = '';
            if (item.activeInstallment) {
                extraBadge = '<span class="badge badge-indigo">' + escapeHtml(t('installmentBadge', { i: item.activeInstallment })) + '</span>';
            } else if (item.recurring) {
                extraBadge = '<span class="badge badge-teal">' + SVG_ICONS.repeat + ' ' + escapeHtml(t('recurringBadge')) + '</span>';
            }
            var chips = entryChipsHtml(item, true), refInfo = '';
            if (item.date) {
                refInfo = '<details class="ref-info"><summary aria-label="Info">i</summary><div>' +
                    escapeHtml(t('recordedOn') + fmtEntryDate(item.date, true)) + '</div></details>';
            }
            return '<div class="list-item-card row-compact"' + (dim ? ' style="opacity:0.72; border-style:dashed;"' : '') + '>' +
                compactRow(item, dim) +
                refInfo +
                '<div class="item-meta">' +
                    '<div class="item-title">' + escapeHtml(item.description) + '</div>' +
                    '<div style="display:flex; align-items:center; gap:5px; flex-wrap:wrap; margin-top:4px;">' +
                        '<span class="badge cat-badge" style="--cb:' + catMeta.bg + '; --cf:' + catMeta.fg + '; --cc:' + catMeta.color + ';">' +
                            '<span class="cat-dot" style="background:' + catMeta.color + ';"></span>' +
                            escapeHtml(translateCategory(item.category)) +
                        '</span>' +
                        extraBadge + chips + dueBadgeHtml(item) + countedToggleHtml(item) +
                    '</div>' +
                '</div>' +
                '<div class="item-right">' +
                    '<span class="item-value" style="color:var(--danger);">\u2212 ' + formatBRL(item.amount) + '</span>' +
                    '<button type="button" class="mini-action-btn" data-action="edit-tx" data-id="' + escapeHtml(item.id) + '" title="' + escapeHtml(t('ttEdit')) + '">' + SVG_ICONS.edit + '</button>' +
                    '<button type="button" class="mini-action-btn" data-action="dup-exp" data-id="' + escapeHtml(item.id) + '" title="' + escapeHtml(t('ttDuplicate')) + '" aria-label="' + escapeHtml(t('ttDuplicate')) + '"><svg class="svg-ico-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg></button>' +
                    '<button type="button" class="mini-action-btn" data-action="del-exp" data-id="' + escapeHtml(item.id) + '" title="' + escapeHtml(t('ttDelete')) + '">' + SVG_ICONS.close + '</button>' +
                '</div>' +
            '</div>';
        }

        function renderExpensesTab(summary) {
            document.getElementById('expensesTabTotalText').textContent = formatBRL(summary.expense);
            var cnt = summary.expenses.length;
            document.getElementById('expensesTabCountBadge').textContent = cnt + ' ' + t(cnt === 1 ? 'itemOne' : 'itemMany');

            var searchEl = document.getElementById('expenseSearchInput');
            var filterEl = document.getElementById('expenseCategoryFilter');
            var searchQ = String(searchEl ? searchEl.value : '').trim().toLowerCase();
            var catFilter = filterEl ? filterEl.value : 'ALL';
            function keep(exp) {
                if (catFilter !== 'ALL' && exp.category !== catFilter) return false;
                if (searchQ && exp.description.toLowerCase().indexOf(searchQ) === -1) return false;
                return true;
            }
            var counted = summary.expenses.filter(keep);
            var pending = summary.pendingExpenses.filter(keep);

            var listBox = document.getElementById('expensesListContainer');
            if (!listBox) return;
            if (!counted.length && !pending.length) {
                listBox.innerHTML = '<div class="empty-box">' + escapeHtml(t('expEmptyList')) + '</div>';
                return;
            }
            var html = counted.map(function (it) { return expenseItemHtml(it, false); }).join('');
            if (pending.length) {
                html += '<div class="card-sub" style="margin:10px 2px 0; font-weight:600;">' + escapeHtml(t('pendingListTitle')) + '</div>';
                html += pending.map(function (it) { return expenseItemHtml(it, true); }).join('');
            }
            listBox.innerHTML = html;
        }

        // Grafico de pizza (rosca) generico: slices = [{ label, value, color }]
        function buildDonutSvg(slices, centerText, ariaLabel) {
            var total = 0;
            slices.forEach(function (sl) { total += sl.value; });
            if (!slices.length || total <= 0) return '';
            // anel fino com pontas arredondadas e um respiro entre as fatias
            var cx = 80, cy = 80, rad = 66, wid = 12, len = 2 * Math.PI * rad, gap = slices.length > 1 ? wid + 5 : 0, offset = 0, paths = '';
            for (var i = 0; i < slices.length; i++) {
                var sl = slices[i], frac = sl.value / total, seg = len * frac;
                var dash = slices.length > 1 ? Math.max(0.1, seg - gap) : len;
                paths += '<circle class="donut-slice" data-label="' + escapeHtml(sl.label) + '" data-pct="' + Math.round(frac * 100) + '%" cx="' + cx + '" cy="' + cy + '" r="' + rad + '" fill="none" stroke="' + sl.color + '"' +
                    ' style="cursor:pointer; transition:opacity 0.15s; stroke-width:' + wid + 'px; stroke-linecap:' + (slices.length > 1 ? 'round' : 'butt') + '; stroke-dasharray:' + dash.toFixed(2) + ' ' + (len - dash + 0.01).toFixed(2) + '; stroke-dashoffset:' + (-(offset + gap / 2)).toFixed(2) + ';"' +
                    ' transform="rotate(-90 ' + cx + ' ' + cy + ')"><title>' + escapeHtml(sl.label + ' - ' + Math.round(frac * 100) + '%') + '</title></circle>';
                offset += seg;
            }
            var fs = centerText.length > 13 ? 14 : centerText.length > 10 ? 16 : 19;
            var center = '<g class="donut-total" style="pointer-events:none;"><text x="' + cx + '" y="' + (cy - 9) + '" text-anchor="middle" font-size="10" style="fill:var(--text-muted)">Total</text>' +
                '<text x="' + cx + '" y="' + (cy + 13) + '" text-anchor="middle" font-size="' + fs + '" font-weight="700" style="fill:var(--text-main)">' + escapeHtml(centerText) + '</text></g>' +
                '<g class="donut-info" style="display:none; pointer-events:none;">' +
                    '<text class="donut-info-name" x="' + cx + '" y="' + (cy - 5) + '" text-anchor="middle" font-size="10" font-weight="700" style="font-family:var(--font-ui)" style="fill:var(--text-muted)"></text>' +
                    '<text class="donut-info-pct" x="' + cx + '" y="' + (cy + 16) + '" text-anchor="middle" font-size="19" font-weight="700" style="font-family:var(--font-ui)" style="fill:var(--title)"></text>' +
                '</g>';
            return '<div style="display:flex; justify-content:center;"><svg class="donut" viewBox="0 0 160 160" role="img" aria-label="' + escapeHtml(ariaLabel || '') + '" style="width:184px; height:184px;">' + paths + center + '</svg></div>';
        }

        // Toque em uma fatia: mostra nome e porcentagem no centro; toque de novo (ou no centro) para voltar
        function handleDonutClick(svg, slice) {
            var all = svg.querySelectorAll('.donut-slice');
            var total = svg.querySelector('.donut-total');
            var info = svg.querySelector('.donut-info');
            var wasActive = slice && slice.classList.contains('is-active');
            for (var i = 0; i < all.length; i++) {
                all[i].classList.remove('is-active');
                all[i].style.opacity = '1';
            }
            if (!slice || wasActive) {
                if (total) total.style.display = '';
                if (info) info.style.display = 'none';
                return;
            }
            slice.classList.add('is-active');
            for (var k = 0; k < all.length; k++) {
                if (all[k] !== slice) all[k].style.opacity = '0.4';
            }
            var name = slice.getAttribute('data-label') || '';
            var nameEl = svg.querySelector('.donut-info-name');
            var pctEl = svg.querySelector('.donut-info-pct');
            if (nameEl) {
                nameEl.textContent = name.length > 15 ? name.slice(0, 14) + '\u2026' : name;
                nameEl.setAttribute('font-size', name.length > 10 ? '8.5' : '10');
            }
            if (pctEl) pctEl.textContent = slice.getAttribute('data-pct') || '';
            if (total) total.style.display = 'none';
            if (info) info.style.display = '';
        }

        function buildPieSvg(entries, total) {
            var slices = entries.map(function (e) {
                var meta = CATEGORIES[e.category] || CATEGORIES['Outros'];
                return { label: translateCategory(e.category), value: e.total, color: meta.color };
            });
            return buildDonutSvg(slices, formatBRL(total), t('ovCatTitle'));
        }

        // categorias ocultas no gráfico (vale enquanto o app estiver aberto)
        var catHidden = {};
        document.addEventListener('click', function (ev) {
            var chip = ev.target.closest('[data-cat-toggle]');
            if (!chip) return;
            var cat = chip.getAttribute('data-cat-toggle');
            if (cat) catHidden[cat] = !catHidden[cat]; else catHidden = {};
            renderAll();
            var again = document.querySelector('[data-cat-toggle="' + cat + '"]');
            if (again) again.focus({ preventScroll: true });
        });

        function renderOverviewTab(summary) {
            var mLabel = formatMonthMMYYYY(appState.currentMonth);
            document.getElementById('monthNumericLabel').textContent = mLabel;
            document.getElementById('overviewMonthChip').textContent = mLabel;
            document.getElementById('overviewBalanceValue').textContent = formatBRL(summary.balance);
            document.getElementById('overviewIncomeValue').textContent = formatBRL(summary.income);
            document.getElementById('overviewExpenseValue').textContent = formatBRL(summary.expense);

            var statusBadge = document.getElementById('overviewBalanceStatus');
            statusBadge.hidden = !Math.round(summary.balance * 100);
            if (summary.balance >= 0) {
                statusBadge.textContent = t('statusPositive');
                statusBadge.className = 'badge badge-emerald';
            } else {
                statusBadge.textContent = t('statusNegative');
                statusBadge.className = 'badge badge-rose';
            }

            var catTotals = {};
            for (var i = 0; i < summary.expenses.length; i++) {
                var e = summary.expenses[i];
                catTotals[e.category] = (catTotals[e.category] || 0) + e.amount;
            }
            var catEntries = Object.keys(catTotals).map(function (c) {
                return { category: c, total: catTotals[c] };
            }).sort(function (a, b) { return b.total - a.total; });

            document.getElementById('overviewCatCountBadge').textContent = catEntries.length + ' ' + t(catEntries.length === 1 ? 'catOne' : 'catMany');

            var catBox = document.getElementById('categoryBreakdownContainer');
            if (catBox) {
                if (!catEntries.length) {
                    catBox.innerHTML = '<div class="empty-box">' + escapeHtml(t('emptyCatMonth', { m: mLabel })) + '</div>';
                } else {
                    var cHtml = '';
                    var shown = catEntries.filter(function (e) { return !catHidden[e.category]; });
                    var shownTotal = shown.reduce(function (sum, e) { return sum + e.total; }, 0);
                    var denom = shownTotal > 0 ? shownTotal : 1;
                    for (var c = 0; c < catEntries.length; c++) {
                        var row = catEntries[c], on = !catHidden[row.category];
                        var meta = CATEGORIES[row.category] || CATEGORIES['Outros'];
                        var pct = on ? Math.min(100, Math.round((row.total / denom) * 100)) : 0;
                        cHtml += '<button type="button" class="cat-row" data-cat-toggle="' + escapeHtml(row.category) + '" aria-pressed="' + on + '">' +
                            '<span class="cat-line">' +
                                '<span class="cat-check" aria-hidden="true"></span>' +
                                '<span class="cat-dot" style="background:' + meta.color + ';"></span>' +
                                '<span class="cat-name">' + escapeHtml(translateCategory(row.category)) + '</span>' +
                                '<span class="num-tabular cat-val">' + formatBRL(row.total) + (on ? ' (' + pct + '%)' : '') + '</span>' +
                            '</span>' +
                            '<span class="bar-track"><span class="bar-fill" style="display:block; width:' + pct + '%; background:' + meta.color + ';"></span></span>' +
                        '</button>';
                    }
                    if (shown.length < catEntries.length) cHtml += '<button type="button" class="btn btn-secondary" data-cat-toggle="">' + escapeHtml(t('catShowAll')) + '</button>';
                    catBox.innerHTML = (shown.length ? buildPieSvg(shown, shownTotal) : '<div class="empty-box">' + escapeHtml(t('catNone')) + '</div>') + cHtml;
                }
            }

            var recBox = document.getElementById('recentMovementsContainer');
            if (recBox) {
                var combined = [];
                if (summary.dividends > 0) {
                    combined.push({
                        title: t('dividendsTitle'),
                        sub: t('autoBadge'),
                        amount: summary.dividends,
                        order: 1e9,
                        isIncome: true
                    });
                }
                for (var r = 0; r < summary.incomes.length; r++) {
                    var inc = summary.incomes[r];
                    combined.push({
                        title: inc.description,
                        sub: translateCategory(inc.category),
                        amount: inc.amount,
                        order: inc.order,
                        isIncome: true
                    });
                }
                for (var x = 0; x < summary.expenses.length; x++) {
                    var exp = summary.expenses[x];
                    combined.push({
                        title: exp.description,
                        sub: translateCategory(exp.category),
                        amount: exp.amount,
                        order: exp.order,
                        isIncome: false
                    });
                }

                if (!combined.length) {
                    recBox.innerHTML = '<div class="empty-box">' + escapeHtml(t('emptyMovMonth', { m: mLabel })) + '</div>';
                } else {
                    combined.sort(function (a, b) { return a.order - b.order; });
                    var limit = uiFlags.recentExpanded ? combined.length : Math.min(3, combined.length);
                    var rHtml = '';
                    for (var m = 0; m < limit; m++) {
                        var mv = combined[m];
                        rHtml += '<div style="display:flex; justify-content:space-between; align-items:center; padding:8px 10px; background:var(--bg-subtle); border:1px solid var(--border-soft); border-radius:11px; gap:8px;">' +
                            '<div class="item-meta">' +
                                '<div class="item-title" style="font-size:13.5px;">' + escapeHtml(mv.title) + '</div>' +
                                '<div class="item-sub" style="font-size: 12px; margin-top:1px;">' + escapeHtml(mv.sub) + '</div>' +
                            '</div>' +
                            '<span class="item-value" style="font-size:13.5px; color:' + (mv.isIncome ? 'var(--pos-text)' : 'var(--danger)') + ';">' +
                                (mv.isIncome ? '+ ' : '\u2212 ') + formatBRL(mv.amount) +
                            '</span>' +
                        '</div>';
                    }
                    if (combined.length > 1) {
                        rHtml += '<button type="button" data-action="toggle-recent" class="btn-secondary" style="width:100%;" aria-expanded="' + String(uiFlags.recentExpanded) + '">' +
                            escapeHtml(uiFlags.recentExpanded ? t('recCollapse') : t('recExpand', { n: combined.length })) + '</button>';
                    }
                    recBox.innerHTML = rHtml;
                }
            }
        }

        function incomeItemHtml(item, dim) {
            return '<div class="list-item-card row-compact" data-name="' + escapeHtml(normDesc(item.description)) + '" data-cat="' + escapeHtml(item.category) + '"' + (dim ? ' style="opacity:0.72; border-style:dashed;"' : '') + '>' +
                compactRow(item, dim) +
                '<div class="item-meta">' +
                    '<div class="item-title">' + escapeHtml(item.description) + '</div>' +
                    '<div style="display:flex; align-items:center; gap:5px; flex-wrap:wrap; margin-top:4px;">' +
                        '<span class="badge badge-emerald">' + escapeHtml(translateCategory(item.category)) + '</span>' +
                        (item.recurring ? '<span class="badge badge-teal">' + SVG_ICONS.repeat + ' ' + escapeHtml(t('recurringBadge')) + '</span>' : '') +
                        entryChipsHtml(item) + dueBadgeHtml(item) + countedToggleHtml(item) +
                    '</div>' +
                '</div>' +
                '<div class="item-right">' +
                    '<span class="item-value" style="color:var(--pos-text);">+' + formatBRL(item.amount) + '</span>' +
                    '<button type="button" class="mini-action-btn" data-action="edit-tx" data-id="' + escapeHtml(item.id) + '" title="' + escapeHtml(t('ttEdit')) + '">' + SVG_ICONS.edit + '</button>' +
                    '<button type="button" class="mini-action-btn" data-action="del-inc" data-id="' + escapeHtml(item.id) + '" title="' + escapeHtml(t('ttDelete')) + '">' + SVG_ICONS.close + '</button>' +
                '</div>' +
            '</div>';
        }

        /* ===== Receitas: busca, filtro e comparação com o mês anterior ===== */
        // categoria automática: aprende com as suas receitas; sem histórico, usa palavras-chave
        function detectIncomeCategory(desc) {
            var key = normDesc(desc), first = key.split(' ')[0];
            var past = appState.transactions.filter(function (x) { return x.type === 'income'; }).reverse();
            var hit = past.find(function (x) { return normDesc(x.description) === key; }) ||
                (first.length >= 3 && past.find(function (x) { return normDesc(x.description).split(' ')[0] === first; }));
            if (hit) return hit.category;
            var low = String(desc).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
            if (/salario|ordenado|holerite|pro.?labore|salary|paycheck|sueldo|nomina|gehalt|lohn/.test(low)) return 'Salário';
            if (/freela|frila|projeto|consultoria|servico|cliente|comissao|bico|job|project|proyecto|projekt|auftrag/.test(low)) return 'Freelance';
            if (/bonus|13o|decimo|ferias|\bplr\b|venda|reembolso|cashback|presente|premio|restituicao|extra|refund|gift|reembolso|verkauf/.test(low)) return 'Extra';
            return 'Outros';
        }
        function filterIncomes() {
            var box = document.getElementById('incomeListContainer'), q = document.getElementById('incomeSearchInput'), f = document.getElementById('incomeFilterSelect');
            if (!box || !q || !f) return;
            var term = normDesc(q.value), cat = f.value, active = Boolean(term || cat), shown = 0;
            Array.from(box.children).forEach(function (el) {
                if (el.id === 'incomeNoResult') return;
                var isItem = el.hasAttribute('data-cat');
                var ok = !active || (isItem && el.getAttribute('data-name').indexOf(term) > -1 && (!cat || el.getAttribute('data-cat') === cat));
                el.hidden = !ok; el.style.display = ok ? '' : 'none';
                if (ok && isItem) shown++;
            });
            document.getElementById('incomeNoResult').hidden = !active || shown > 0;
        }
        function renderIncomeExtras(summary) {
            var filter = document.getElementById('incomeFilterSelect'), chosen = filter.value;
            filter.innerHTML = '<option value="">' + escapeHtml(t('allCats')) + '</option>' + Array.from(document.getElementById('incomeCategorySelect').options).filter(function (o) { return o.value !== 'auto'; }).map(function (o) {
                return '<option value="' + escapeHtml(o.value) + '">' + escapeHtml(translateCategory(o.value)) + '</option>';
            }).join('');
            filter.value = chosen;
            document.getElementById('incomeSearchInput').placeholder = t('incSearch');
            var prevMonth = addMonths(summary.month, -1), prev = getMonthSummary(prevMonth).income, diff = Math.round((summary.income - prev) * 100) / 100;
            var line = document.getElementById('incomeCompare');
            line.hidden = !prev && !summary.income;
            line.textContent = t(diff > 0 ? 'cmpMore' : diff < 0 ? 'cmpLess' : 'cmpSame', { v: formatBRL(Math.abs(diff)), m: formatMonthMMYYYY(prevMonth) });
            line.style.color = diff < 0 ? 'var(--neg-text, #be123c)' : 'var(--pos-text)';
            var none = document.createElement('div');
            none.id = 'incomeNoResult'; none.className = 'empty-box'; none.hidden = true; none.textContent = t('noResult');
            document.getElementById('incomeListContainer').appendChild(none);
            filterIncomes();
        }
        document.addEventListener('input', function (ev) { if (ev.target.id === 'incomeSearchInput') filterIncomes(); });
        document.addEventListener('change', function (ev) { if (ev.target.id === 'incomeFilterSelect') filterIncomes(); });

        function renderIncomeTab(summary) {
            document.getElementById('incomeTabTotalText').textContent = formatBRL(summary.income);
            var totalCount = summary.incomes.length + (summary.dividends > 0 ? 1 : 0);
            document.getElementById('incomeTabCountBadge').textContent = totalCount + ' ' + t(totalCount === 1 ? 'entryOne' : 'entryMany');

            var listBox = document.getElementById('incomeListContainer');
            if (!listBox) return;

            var html = '';
            if (summary.dividends > 0) {
                html += '<div class="list-item-card row-compact">' +
                    '<button type="button" class="item-summary" data-item="dividends" aria-expanded="' + Boolean(openItems.dividends) + '">' +
                        '<span class="item-ico" style="background:#05966926; color:#059669;"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 17l6-6 4 4 8-9M15 6h6v6"/></svg></span>' +
                        '<span class="item-text"><strong>' + escapeHtml(t('dividendsShort')) + '</strong><small>' + escapeHtml(t('autoBadge')) + '</small></span>' +
                        '<b style="color:var(--pos-text);">+ ' + formatBRL(summary.dividends) + '</b></button>' +
                    '<div class="item-meta"><div class="item-sub">' + escapeHtml(getDividendsFormulaText(summary.month)) + '</div></div>' +
                '</div>';
            }
            html += summary.incomes.map(function (it) { return incomeItemHtml(it, false); }).join('');
            var waiting = appState.investments.reduce(function (sum, inv) {
                return isDividendCounted(inv, summary.month) ? sum : sum + quotasInMonth(inv, summary.month) * safeNum(inv.dividendPerShare, 0, 0);
            }, 0);
            if (waiting > 0) {
                html += '<div class="list-item-card div-waiting"><span>' + escapeHtml(t('dividendsShort') + ' · ' + t('pendingShort')) + '</span><b>+ ' + formatBRL(waiting) + '</b></div>';
            }
            if (summary.pendingIncomes.length) {
                html += '<div class="card-sub" style="margin:10px 2px 0; font-weight:600;">' + escapeHtml(t('pendingListTitle')) + '</div>';
                html += summary.pendingIncomes.map(function (it) { return incomeItemHtml(it, true); }).join('');
            }

            if (!html) {
                listBox.innerHTML = '<div class="empty-box">' + escapeHtml(t('incEmptyList')) + '</div>';
            } else listBox.innerHTML = html;
            renderIncomeExtras(summary);
        }

        /* ===== Patrimônio: detalhe do mês, saldo inicial e comparação ===== */
        var openMonth = null;
        function monthDetailHtml(ym) {
            var sum = getMonthSummary(ym);
            function top(list, sign) {
                return (list || []).slice().sort(function (a, b) { return b.amount - a.amount; }).slice(0, 3).map(function (x) {
                    return '<div><span>' + escapeHtml(x.description) + '</span><span>' + sign + formatBRL(x.amount) + '</span></div>';
                }).join('');
            }
            var incomes = sum.incomes || appState.transactions.filter(function (x) { return x.type === 'income' && x.month === ym; });
            var body = top(incomes, '+ ') + top(sum.expenses, '\u2212 ');
            return '<div class="hist-detail"><strong>' + escapeHtml(t('monthTop', { m: formatMonthMMYYYY(ym) })) + '</strong>' + (body || '<div>' + escapeHtml(t('noResult')) + '</div>') + '</div>';
        }
        function toggleMonth(ev) {
            var row = ev.target.closest && ev.target.closest('.hist-row');
            if (!row || (ev.type === 'keydown' && ev.key !== 'Enter' && ev.key !== ' ')) return;
            ev.preventDefault();
            var ym = row.getAttribute('data-month');
            openMonth = openMonth === ym ? null : ym;
            renderWealthTab();
            var again = document.querySelector('.hist-row[data-month="' + ym + '"]'); if (again) again.focus({ preventScroll: true });
        }
        document.addEventListener('click', toggleMonth);
        document.addEventListener('keydown', toggleMonth);
        function showInitCard(show) {
            var card = document.getElementById('initCard'), btn = document.getElementById('initEditBtn');
            card.hidden = !show; btn.setAttribute('aria-expanded', String(show));
        }
        document.addEventListener('click', function (ev) {
            if (ev.target.closest('#initEditBtn')) {
                var hidden = document.getElementById('initCard').hidden;
                showInitCard(hidden);
                if (hidden) document.getElementById('initialBalanceInput').focus();
            } else if (ev.target.closest('#btnSaveInitialBalance')) setTimeout(function () { showInitCard(false); }, 0);
        });
        function goalPlanHtml(g) {
            if (!g.deadline || g.reserved >= g.target) return '';
            var a = appState.currentMonth.split('-'), b = g.deadline.split('-');
            var n = (b[0] - a[0]) * 12 + (b[1] - a[1]);
            var text = n < 0 ? t('goalLate') : t('goalPlan', { d: formatMonthMMYYYY(g.deadline), v: formatBRL((g.target - g.reserved) / Math.max(1, n)) });
            return '<div class="goal-plan">' + escapeHtml(text) + '</div>';
        }

        function renderWealthTab() {
            var wealth = getAccumulatedWealthUntil(appState.currentMonth);
            var mLabel = formatMonthMMYYYY(appState.currentMonth);

            document.getElementById('wealthUntilLabel').textContent = t('wlUntilFmt', { m: mLabel });
            document.getElementById('wealthGrandTotalText').textContent = formatBRL(wealth.grandTotal);
            document.getElementById('wealthInitialDisplay').textContent = formatBRL(wealth.initialBalance);

            var accEl = document.getElementById('wealthMonthsAccumDisplay');
            accEl.textContent = (wealth.monthsAccumulated >= 0 ? '+ ' : '') + formatBRL(wealth.monthsAccumulated);
            accEl.style.color = wealth.monthsAccumulated >= 0 ? '#6ee7b7' : '#fda4af';

            var stBadge = document.getElementById('wealthGrandStatusBadge');
            var prevYm = addMonths(appState.currentMonth, -1), first = getFirstRecordMonth(), cmp = document.getElementById('wealthCompare');
            cmp.hidden = !(first && compareYYYYMM(prevYm, first) >= 0);
            if (!cmp.hidden) {
                var diff = Math.round((wealth.grandTotal - getAccumulatedWealthUntil(prevYm).grandTotal) * 100) / 100;
                cmp.textContent = t(diff > 0 ? 'cmpMore' : diff < 0 ? 'cmpLess' : 'cmpSame', { v: formatBRL(Math.abs(diff)), m: formatMonthMMYYYY(prevYm) });
                cmp.style.color = diff < 0 ? '#fda4af' : '#6ee7b7';
            }
            stBadge.hidden = !Math.round(wealth.grandTotal * 100);
            if (wealth.grandTotal >= 0) {
                stBadge.textContent = t('statusPositive');
                stBadge.className = 'badge badge-emerald';
            } else {
                stBadge.textContent = t('statusNegative');
                stBadge.className = 'badge badge-rose';
            }

            var initInput = document.getElementById('initialBalanceInput');
            if (initInput && document.activeElement !== initInput) {
                initInput.value = wealth.initialBalance.toFixed(2).replace('.', decSep());
            }

            var pills = document.querySelectorAll('#historyRangeBar .range-pill');
            for (var p = 0; p < pills.length; p++) {
                pills[p].classList.toggle('is-active', pills[p].getAttribute('data-range') === appState.historyRange);
            }

            var series = buildHistorySeries(appState.historyRange);
            document.getElementById('histSummaryIncome').textContent = formatBRL(series.totalIncome);
            document.getElementById('histSummaryExpense').textContent = formatBRL(series.totalExpense);
            document.getElementById('histSummaryBalance').textContent = formatBRL(series.totalBalance);

            var svgWrap = document.getElementById('historyChartSvgWrap');
            if (svgWrap) {
                var maxVal = 10;
                for (var i = 0; i < series.points.length; i++) {
                    if (series.points[i].income > maxVal) maxVal = series.points[i].income;
                    if (series.points[i].expense > maxVal) maxVal = series.points[i].expense;
                }
                var w = 360;
                var h = 132;
                var padB = 22;
                var usableH = h - padB - 10;
                var colW = w / Math.max(1, series.points.length);
                var barW = Math.min(9, Math.max(3, colW * 0.28));

                var barsSvg = '';
                for (var g = 0; g < 4; g++) {
                    var gy = 10 + usableH * g / 3;
                    barsSvg += '<line x1="0" x2="' + w + '" y1="' + gy + '" y2="' + gy + '" stroke-dasharray="3 4" style="stroke:var(--border-soft)"/>';
                }
                for (var b = 0; b < series.points.length; b++) {
                    var pt = series.points[b];
                    var cx = b * colW + colW / 2;
                    var incH = Math.round((pt.income / maxVal) * usableH);
                    var expH = Math.round((pt.expense / maxVal) * usableH);
                    barsSvg += '<rect x="' + (cx - barW - 1.5) + '" y="' + (h - padB - incH) + '" width="' + barW + '" height="' + Math.max(2, incH) + '" rx="' + Math.min(barW, Math.max(2, incH)) / 2 + '" fill="#059669"/>';
                    barsSvg += '<rect x="' + (cx + 1) + '" y="' + (h - padB - expH) + '" width="' + barW + '" height="' + Math.max(2, expH) + '" rx="' + Math.min(barW, Math.max(2, expH)) / 2 + '" style="fill:var(--danger)"/>';
                    if (series.points.length <= 8 || b % 2 === 0) {
                        barsSvg += '<text x="' + cx + '" y="' + (h - 6) + '" text-anchor="middle" font-size="9" style="fill:var(--text-muted)">' + pt.label.slice(0, 3) + pt.label.slice(-2) + '</text>';
                    }
                }
                svgWrap.innerHTML = '<svg viewBox="0 0 ' + w + ' ' + h + '" style="width:100%; height:auto; display:block;">' + barsSvg + '</svg>';
            }

            var tblBox = document.getElementById('historyTableContainer');
            if (tblBox) {
                var tHtml = '<div class="stack-gap" style="margin-top:6px;">';
                for (var k = 0; k < series.points.length; k++) {
                    var row = series.points[k];
                    if (!row.income && !row.expense) continue;
                    var ym = addMonths(appState.currentMonth, k - series.points.length + 1), opened = openMonth === ym;
                    tHtml += '<div role="button" tabindex="0" data-month="' + ym + '" aria-expanded="' + opened + '" class="num-tabular hist-row" style="display:flex; justify-content:space-between; align-items:center; padding:8px 10px; background:var(--bg-subtle); border:1px solid var(--border-soft); border-radius:10px; font-size:12px;">' +
                        '<strong style="font-weight:600;">' + escapeHtml(row.label) + '</strong>' +
                        '<span style="color:var(--pos-text); font-weight:600;">+ ' + formatBRL(row.income) + '</span>' +
                        '<span style="color:var(--danger); font-weight:600;">− ' + formatBRL(row.expense) + '</span>' +
                        '<strong style="font-weight:600; color:' + (row.balance >= 0 ? 'var(--title2)' : 'var(--danger)') + ';">' + formatBRL(row.balance) + '</strong>' +
                    '</div>';
                    if (opened) tHtml += monthDetailHtml(ym);
                }
                tHtml += '</div>';
                tblBox.innerHTML = tHtml;
            }
        }

        // =====================================================================
        // METAS, RELATORIO DO MES E ALOCACAO
        // =====================================================================
        function sanitizeGoal(raw) {
            if (!raw || typeof raw !== 'object') return null;
            var name = sanitizePlainText(raw.name, 60);
            var target = safeNum(raw.target, 0, 0, 1e12);
            if (!name || target <= 0) return null;
            return {
                id: sanitizePlainText(raw.id, 60) || uid('goal'),
                name: name,
                target: Number(target.toFixed(2)),
                reserved: Number(safeNum(raw.reserved, 0, 0, 1e12).toFixed(2)),
                main: Boolean(raw.main),
                deadline: isValidYYYYMM(raw.deadline) ? raw.deadline : '',
                contributions: (Array.isArray(raw.contributions) ? raw.contributions : []).filter(function (c) {
                    return c && /^\d{4}-\d{2}-\d{2}$/.test(String(c.date)) && safeNum(c.amount, 0, 0) > 0;
                }).slice(-500).map(function (c) {
                    return { id: sanitizePlainText(c.id, 60) || uid('ct'), date: String(c.date), amount: Number(safeNum(c.amount, 0, 0, 1e12).toFixed(2)) };
                })
            };
        }

        function getFirstRecordMonth() {
            var start = null;
            function consider(m) {
                if (isValidYYYYMM(m) && (start === null || compareYYYYMM(m, start) < 0)) start = m;
            }
            for (var i = 0; i < appState.transactions.length; i++) consider(appState.transactions[i].month);
            for (var v = 0; v < appState.investments.length; v++) consider(appState.investments[v].startMonth);
            if (safeNum(appState.initialBalance, 0) !== 0) consider(appState.initialBalanceMonth);
            return start;
        }

        function getAverageMonthlySurplus() {
            var start = getFirstRecordMonth();
            if (start === null) return 0;
            var from = addMonths(appState.currentMonth, -5);
            if (compareYYYYMM(from, start) < 0) from = start;
            if (compareYYYYMM(from, appState.currentMonth) > 0) return 0;
            var sum = 0;
            var count = 0;
            var cursor = from;
            while (compareYYYYMM(cursor, appState.currentMonth) <= 0 && count < 12) {
                sum += getMonthSummary(cursor).balance;
                cursor = addMonths(cursor, 1);
                count++;
            }
            return count ? sum / count : 0;
        }

        function goalEtaText(goal, avg) {
            var remaining = goal.target - goal.reserved;
            if (remaining <= 0) return '';
            if (avg <= 0) return t('goalEtaNone');
            var n = Math.ceil(remaining / avg);
            if (n > 1200) return t('goalEtaNone');
            var d = formatMonthMMYYYY(addMonths(appState.currentMonth, n));
            return n === 1 ? t('goalEtaOne', { d: d }) : t('goalEtaMany', { n: n, d: d });
        }

        function goalBarHtml(pct, done) {
            return '<div class="bar-track" style="height:8px;"><div class="bar-fill" style="width:' + pct + '%; background:' + (done ? '#059669' : '#7c3aed') + ';"></div></div>';
        }

        function formatISODate(iso) {
            var p = String(iso).split('-');
            if (p.length !== 3) return iso;
            return langInfo().date === 'mdy' ? p[1] + '/' + p[2] + '/' + p[0] : p[2] + '/' + p[1] + '/' + p[0];
        }

        function goalHistoryHtml(g) {
            var list = g.contributions || [];
            if (!list.length) return '';
            var open = Boolean(uiFlags.goalHistoryOpen[g.id]);
            var html = '<button type="button" data-action="goal-history-toggle" data-id="' + escapeHtml(g.id) + '" aria-expanded="' + String(open) + '" style="margin-top:8px; border:none; background:transparent; color:var(--primary-text); font-family:var(--font-ui); font-size:12px; font-weight:600; cursor:pointer; padding:4px 0; touch-action:manipulation;">' +
                escapeHtml(open ? t('goalHistoryHide') : t('goalHistoryBtn', { n: list.length })) + '</button>';
            if (open) {
                html += '<div style="margin-top:4px; display:flex; flex-direction:column; gap:6px;">' +
                    list.slice().reverse().map(function (c) {
                        return '<div style="display:flex; justify-content:space-between; align-items:center; gap:8px; padding:6px 6px 6px 10px; background:var(--bg-subtle); border:1px solid var(--border-soft); border-radius:10px; font-size:12.5px;">' +
                            '<span class="num-tabular" style="color:var(--text-muted);">' + escapeHtml(formatISODate(c.date)) + '</span>' +
                            '<span style="display:flex; align-items:center; gap:8px;">' +
                                '<strong class="num-tabular" style="color:var(--pos-text);">+' + formatBRL(c.amount) + '</strong>' +
                                '<button type="button" class="mini-action-btn" data-action="goal-contrib-del" data-id="' + escapeHtml(g.id) + '" data-cid="' + escapeHtml(c.id) + '" title="' + escapeHtml(t('goalContribRemove')) + '" aria-label="' + escapeHtml(t('goalContribRemove')) + '">' + SVG_ICONS.close + '</button>' +
                            '</span>' +
                        '</div>';
                    }).join('') + '</div>';
            }
            return html;
        }

        function renderGoalsUI() {
            var listBox = document.getElementById('goalsListContainer');
            var warnBox = document.getElementById('goalsWarning');
            var goals = (appState.goals || []).slice().sort(function (a, b) { return (b.main ? 1 : 0) - (a.main ? 1 : 0); });
            var avg = getAverageMonthlySurplus();
            var wealth = getAccumulatedWealthUntil(appState.currentMonth);

            if (listBox) {
                if (!goals.length) {
                    listBox.innerHTML = '<div class="empty-box">' + escapeHtml(t('goalEmpty')) + '</div>';
                } else {
                    var html = '';
                    for (var i = 0; i < goals.length; i++) {
                        var g = goals[i];
                        var done = g.reserved >= g.target;
                        var pct = Math.min(100, Math.round((g.reserved / g.target) * 100));
                        var eta = goalEtaText(g, avg);
                        var starStyle = g.main ? 'background:var(--primary-soft); color:var(--primary-text); border-color:#c4b5fd;' : '';
                        html += '<div style="border:1px solid ' + (g.main ? 'var(--tint-border)' : 'var(--border-soft)') + '; background:' + (g.main ? 'var(--tint-bg)' : 'var(--bg-card)') + '; border-radius:14px; padding:12px 13px;">' +
                            '<div style="display:flex; justify-content:space-between; align-items:flex-start; gap:8px;">' +
                                '<div class="item-meta">' +
                                    '<div class="item-title">' + escapeHtml(g.name) + '</div>' +
                                    '<div style="display:flex; gap:5px; flex-wrap:wrap; margin-top:4px;">' +
                                        (g.main ? '<span class="badge badge-indigo">' + escapeHtml(t('goalMain')) + '</span>' : '') +
                                        (done ? '<span class="badge badge-emerald">' + escapeHtml(t('goalDone')) + '</span>' : '') +
                                    '</div>' +
                                '</div>' +
                                '<div class="item-right">' +
                                    '<button type="button" class="mini-action-btn" style="' + starStyle + '" data-action="goal-main" data-id="' + escapeHtml(g.id) + '" title="' + escapeHtml(t('goalSetMain')) + '" aria-label="' + escapeHtml(t('goalSetMain')) + '" aria-pressed="' + String(g.main) + '">' +
                                        '<svg class="svg-ico-sm" viewBox="0 0 24 24" fill="' + (g.main ? 'currentColor' : 'none') + '" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>' +
                                    '</button>' +
                                    '<button type="button" class="mini-action-btn" data-action="edit-goal" data-id="' + escapeHtml(g.id) + '" title="' + escapeHtml(t('ttEdit')) + '">' + SVG_ICONS.edit + '</button>' +
                                '</div>' +
                            '</div>' +
                            '<div style="margin-top:8px;">' + goalBarHtml(pct, done) + '</div>' +
                            '<div style="display:flex; justify-content:space-between; gap:8px; margin-top:6px; font-size:12px; color:var(--text-muted);">' +
                                '<span class="num-tabular">' + escapeHtml(t('goalReservedOf', { r: formatBRL(g.reserved), t: formatBRL(g.target) })) + ' (' + pct + '%)</span>' +
                                (done ? '' : '<span class="num-tabular" style="font-weight:600; color:var(--title2);">' + escapeHtml(t('goalRemaining', { v: formatBRL(g.target - g.reserved) })) + '</span>') +
                            '</div>' +
                            (eta ? '<div style="margin-top:4px; font-size: 12px; color:var(--text-muted);">' + escapeHtml(eta) + '</div>' : '') +
                            goalPlanHtml(g) +
                            '<button type="button" class="btn-secondary" data-action="goal-add" data-id="' + escapeHtml(g.id) + '" style="width:100%; margin-top:10px; display:flex; align-items:center; justify-content:center; gap:6px;">' +
                                '<svg class="svg-ico-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>' +
                                escapeHtml(t('goalAddBtn')) + '</button>' +
                            goalHistoryHtml(g) +
                        '</div>';
                    }
                    if (avg > 0) {
                        html += '<div style="font-size: 12px; color:var(--text-light);">' + escapeHtml(t('goalAvgNote', { v: formatBRL(avg) })) + '</div>';
                    }
                    listBox.innerHTML = html;
                }
            }

            if (warnBox) {
                var reservedSum = 0;
                for (var w = 0; w < goals.length; w++) reservedSum += goals[w].reserved;
                if (reservedSum > 0 && reservedSum > wealth.grandTotal + 0.004) {
                    warnBox.innerHTML = '<div style="background:var(--warn-bg); border:1px solid var(--warn-border); color:var(--warn-text); border-radius:12px; padding:8px 11px; font-size: 12px; line-height:1.4;">' +
                        escapeHtml(t('goalWarn', { s: formatBRL(reservedSum), w: formatBRL(wealth.grandTotal) })) + '</div>';
                } else {
                    warnBox.innerHTML = '';
                }
            }
        }

        function openGoalModal(id) {
            var goal = null;
            if (id) {
                for (var i = 0; i < appState.goals.length; i++) {
                    if (appState.goals[i].id === id) { goal = appState.goals[i]; break; }
                }
                if (!goal) return;
            }
            document.getElementById('goalIdInput').value = goal ? goal.id : '';
            document.getElementById('goalNameInput').value = goal ? goal.name : '';
            document.getElementById('goalTargetInput').value = goal ? goal.target.toFixed(2).replace('.', decSep()) : '';
            document.getElementById('goalReservedInput').value = goal ? goal.reserved.toFixed(2).replace('.', decSep()) : '';
            document.getElementById('goalDeadlineInput').value = goal && goal.deadline ? goal.deadline : '';
            document.getElementById('goalModalHeading').textContent = goal ? t('goalModalEdit') : t('goalModalNew');
            document.getElementById('btnDeleteGoal').style.visibility = goal ? 'visible' : 'hidden';
            openModal('goalModal');
        }

        function getReportData(ym) {
            var sum = getMonthSummary(ym);
            var rate = sum.income > 0 ? Math.round((sum.balance / sum.income) * 1000) / 10 : null;
            var catTotals = {};
            for (var i = 0; i < sum.expenses.length; i++) {
                var e = sum.expenses[i];
                catTotals[e.category] = (catTotals[e.category] || 0) + e.amount;
            }
            var top = null;
            Object.keys(catTotals).forEach(function (c) {
                if (!top || catTotals[c] > top.total) top = { category: c, total: catTotals[c] };
            });
            if (top) top.pct = sum.expense > 0 ? Math.round((top.total / sum.expense) * 100) : 0;
            var prevYm = addMonths(ym, -1);
            var start = getFirstRecordMonth();
            var prev = (start !== null && compareYYYYMM(prevYm, start) >= 0) ? getMonthSummary(prevYm) : null;
            return { sum: sum, rate: rate, top: top, prevYm: prevYm, prev: prev };
        }

        function buildReportLines(ym) {
            var d = getReportData(ym);
            var compare;
            if (!d.prev) {
                compare = t('repNoPrev');
            } else {
                var diff = Number((d.prev.expense - d.sum.expense).toFixed(2));
                var pm = formatMonthMMYYYY(d.prevYm);
                if (Math.abs(diff) < 0.005) compare = t('repSame', { m: pm });
                else if (diff > 0) compare = t('repLess', { v: formatBRL(diff), m: pm });
                else compare = t('repMore', { v: formatBRL(Math.abs(diff)), m: pm });
            }
            return [
                { label: t('repIn'), value: formatBRL(d.sum.income) },
                { label: t('repOut'), value: formatBRL(d.sum.expense) },
                { label: t('repSaveRate'), value: d.rate === null ? '\u2014' : fmtPctSmart(d.rate) + '%' },
                { label: t('repVillain'), value: d.top ? t('repVillainFmt', { c: translateCategory(d.top.category), p: d.top.pct, v: formatBRL(d.top.total) }) : t('repNoExpenses') },
                { label: t('repCompare'), value: compare }
            ];
        }

        function buildReportText() {
            var wasPrivate = uiFlags.privacyMode;
            uiFlags.privacyMode = false;
            var text = '';
            try {
                var ym = appState.currentMonth;
                var lines = buildReportLines(ym);
                text = document.title + ' - ' + t('exSummaryWord') + ' ' + formatMonthMMYYYY(ym);
                for (var i = 0; i < lines.length; i++) {
                    text += '\n' + lines[i].label + ': ' + lines[i].value;
                }
            } finally {
                uiFlags.privacyMode = wasPrivate;
            }
            return text;
        }

        function openReportModal() {
            var ym = appState.currentMonth;
            var lines = buildReportLines(ym);
            document.getElementById('reportModalTitle').textContent = t('repTitleFmt', { m: formatMonthMMYYYY(ym) });
            var html = '';
            for (var i = 0; i < lines.length; i++) {
                html += '<div style="padding:9px 11px; background:var(--bg-subtle); border:1px solid var(--border-soft); border-radius:11px;">' +
                    '<div class="field-label" style="margin:0 0 2px;">' + escapeHtml(lines[i].label) + '</div>' +
                    '<div style="font-size:14px; font-weight:600; color:var(--title); line-height:1.4;">' + escapeHtml(lines[i].value) + '</div>' +
                '</div>';
            }
            document.getElementById('reportBody').innerHTML = html;
            openModal('reportModal');
        }

        function fallbackCopyText(text) {
            var ta = document.createElement('textarea');
            ta.value = text;
            ta.setAttribute('readonly', '');
            ta.style.position = 'fixed';
            ta.style.top = '0';
            ta.style.opacity = '0';
            document.body.appendChild(ta);
            ta.focus();
            ta.select();
            var ok = false;
            try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
            document.body.removeChild(ta);
            return ok;
        }

        function copyReportToClipboard() {
            var text = buildReportText();
            function done(ok) { showToast(ok ? t('toastCopied') : t('toastCopyManual')); }
            if (navigator.clipboard && navigator.clipboard.writeText) {
                navigator.clipboard.writeText(text).then(function () { done(true); }, function () { done(fallbackCopyText(text)); });
            } else {
                done(fallbackCopyText(text));
            }
        }

        var ALLOC_COLORS = ['#6d28d9', '#059669', '#d946ef', '#0284c7', '#e11d48', '#f59e0b', '#4f46e5', '#64748b'];

        function renderAllocationCard() {
            var card = document.getElementById('allocCard');
            if (!card) return;
            var rows = [];
            var totalQ = 0;
            var totalInc = 0;
            for (var i = 0; i < appState.investments.length; i++) {
                var inv = appState.investments[i];
                var q = getTotalQuotas(inv);
                var inc = q * safeNum(inv.dividendPerShare, 0, 0);
                rows.push({ name: inv.name, q: q, inc: inc });
                totalQ += q;
                totalInc += inc;
            }
            if (!rows.length || totalQ <= 0) {
                card.style.display = 'none';
                return;
            }
            card.style.display = 'block';

            var mode = uiFlags.allocMode === 'income' ? 'income' : 'quotas';
            var pills = card.querySelectorAll('[data-action="alloc-mode"]');
            for (var p = 0; p < pills.length; p++) {
                pills[p].classList.toggle('is-active', pills[p].getAttribute('data-mode') === mode);
            }

            rows.sort(function (a, b) { return (mode === 'income' ? b.inc - a.inc : b.q - a.q); });
            for (var c = 0; c < rows.length; c++) rows[c].color = ALLOC_COLORS[c % ALLOC_COLORS.length];
            var total = mode === 'income' ? totalInc : totalQ;

            var slices = [];
            var listHtml = '';
            for (var r = 0; r < rows.length; r++) {
                var row = rows[r];
                var val = mode === 'income' ? row.inc : row.q;
                var pct = total > 0 ? (val / total) * 100 : 0;
                var pctTxt = (pct >= 10 ? String(Math.round(pct)) : fmtPctSmart(pct)) + '%';
                if (val > 0) slices.push({ label: row.name, value: val, color: row.color });
                listHtml += '<div>' +
                    '<div style="display:flex; justify-content:space-between; align-items:center; gap:8px; font-size:12.5px;">' +
                        '<span style="display:inline-flex; align-items:center; gap:6px; font-weight:600; color:var(--title); min-width:0;">' +
                            '<span class="cat-dot" style="background:' + row.color + ';"></span>' + escapeHtml(row.name) +
                        '</span>' +
                        '<span class="num-tabular" style="font-weight:600; color:var(--title2); white-space:nowrap;">' +
                            (mode === 'income' ? formatBRL(row.inc) + t('perMonthSuffix') : formatQty(row.q)) + ' · ' + pctTxt +
                        '</span>' +
                    '</div>' +
                    '<div class="bar-track"><div class="bar-fill" style="width:' + Math.min(100, pct).toFixed(2) + '%; background:' + row.color + ';"></div></div>' +
                '</div>';
            }
            document.getElementById('allocBar').innerHTML = buildDonutSvg(slices, mode === 'income' ? formatBRL(totalInc) : t(totalQ === 1 ? 'allocCenterOne' : 'allocCenterMany', { n: formatQty(totalQ) }), t('allocTitle'));
            document.getElementById('allocList').innerHTML = listHtml;

            var alerts = [];
            if (rows.length >= 2) {
                var topQ = rows.slice().sort(function (a, b) { return b.q - a.q; })[0];
                var pQ = Math.round((topQ.q / totalQ) * 100);
                if (pQ > 50) alerts.push(t('allocWarnQuotas', { n: topQ.name, p: pQ }));
                if (totalInc > 0) {
                    var topI = rows.slice().sort(function (a, b) { return b.inc - a.inc; })[0];
                    var pI = Math.round((topI.inc / totalInc) * 100);
                    if (pI > 50) alerts.push(t('allocWarnIncome', { n: topI.name, p: pI }));
                }
            }
            var alertBox = document.getElementById('allocAlert');
            if (alertBox) {
                alertBox.innerHTML = alerts.length
                    ? '<div style="background:var(--warn-bg); border:1px solid var(--warn-border); color:var(--warn-text); border-radius:12px; padding:8px 11px; font-size: 12px; line-height:1.45;">' +
                        alerts.map(escapeHtml).join('<br>') + '</div>'
                    : '';
            }
        }

        // =====================================================================
        // BLOQUEIO DO APP (PIN + BIOMETRIA)
        // =====================================================================
        var LOCK_KEY = 'zelo_lock_v1';
        var LOCK_FAIL_KEY = 'zelo_lock_fail_v1';
        var LOCK_AFTER_MS = 60000;
        var lockCfg = null;
        var lockUnlocked = true;
        var lockBuffer = '';
        var lockBusy = false;
        var lastHiddenAt = 0;
        var bioAvailable = false;
        var pinMode = 'set';
        var lockTimer = null;

        function randomHex(n) {
            var a = new Uint8Array(n);
            if (window.crypto && crypto.getRandomValues) crypto.getRandomValues(a);
            else for (var i = 0; i < n; i++) a[i] = Math.floor(Math.random() * 256);
            return Array.prototype.map.call(a, function (b) { return ('0' + b.toString(16)).slice(-2); }).join('');
        }

        function hexToBytes(h) {
            var a = new Uint8Array(h.length / 2);
            for (var i = 0; i < a.length; i++) a[i] = parseInt(h.substr(i * 2, 2), 16);
            return a;
        }

        function weakHash(pin, salt) {
            var h = 2166136261;
            var str = salt + ':' + pin;
            for (var r = 0; r < 5000; r++) {
                for (var i = 0; i < str.length; i++) {
                    h ^= str.charCodeAt(i);
                    h = Math.imul(h, 16777619) >>> 0;
                }
                h = (h + r) >>> 0;
            }
            return h.toString(16);
        }

        function canPbkdf2() {
            return Boolean(window.crypto && crypto.subtle && window.TextEncoder);
        }

        function hashPin(pin, salt, algo, cb) {
            if (algo === 'pbkdf2' && canPbkdf2()) {
                var enc = new TextEncoder();
                crypto.subtle.importKey('raw', enc.encode(pin), 'PBKDF2', false, ['deriveBits'])
                    .then(function (key) {
                        return crypto.subtle.deriveBits({ name: 'PBKDF2', salt: hexToBytes(salt), iterations: 150000, hash: 'SHA-256' }, key, 256);
                    })
                    .then(function (bits) {
                        cb(Array.prototype.map.call(new Uint8Array(bits), function (b) { return ('0' + b.toString(16)).slice(-2); }).join(''));
                    })
                    .catch(function () { cb(''); });
            } else {
                cb(weakHash(pin, salt));
            }
        }

        function loadLockCfg() {
            try {
                var raw = SafeStorage.getItem(LOCK_KEY);
                lockCfg = raw ? JSON.parse(raw) : null;
                if (lockCfg && (!lockCfg.hash || !lockCfg.salt || !lockCfg.len)) lockCfg = null;
            } catch (e) {
                lockCfg = null;
            }
        }

        function saveLockCfg() {
            if (lockCfg) {
                var v = JSON.stringify(lockCfg);
                SafeStorage.setItem(LOCK_KEY, v);
                idbSet(LOCK_KEY, v);
            } else {
                SafeStorage.removeItem(LOCK_KEY);
                idbSet(LOCK_KEY, '');
            }
        }

        function getFail() {
            try { return JSON.parse(SafeStorage.getItem(LOCK_FAIL_KEY) || '{}') || {}; } catch (e) { return {}; }
        }
        function lockWaitSeconds() {
            var left = Math.ceil(((getFail().until || 0) - Date.now()) / 1000);
            return left > 0 ? left : 0;
        }
        function registerFail() {
            var f = getFail();
            f.n = (f.n || 0) + 1;
            if (f.n >= 5) f.until = Date.now() + Math.min(300000, 30000 * Math.pow(2, f.n - 5));
            SafeStorage.setItem(LOCK_FAIL_KEY, JSON.stringify(f));
        }
        function clearFail() { SafeStorage.removeItem(LOCK_FAIL_KEY); }

        function setLockMsg(text, isErr) {
            var el = document.getElementById('lockMsg');
            if (!el) return;
            el.textContent = text || '';
            el.style.color = isErr ? '#be123c' : '#4c1d95';
        }

        function updateLockWait() {
            var sec = lockWaitSeconds();
            if (sec > 0) {
                setLockMsg(t('lockWait', { s: sec }), true);
                if (!lockTimer) lockTimer = setInterval(updateLockWait, 1000);
            } else {
                if (lockTimer) { clearInterval(lockTimer); lockTimer = null; }
                setLockMsg('', false);
            }
        }

        function renderLockDots() {
            var box = document.getElementById('lockDots');
            if (!box || !lockCfg) return;
            var h = '';
            for (var i = 0; i < lockCfg.len; i++) h += '<span class="lock-dot' + (i < lockBuffer.length ? ' on' : '') + '"></span>';
            box.innerHTML = h;
        }

        function showLockScreen() {
            if (!lockCfg) return;
            closeAllOverlays();
            lockUnlocked = false;
            lockBuffer = '';
            var brand = document.getElementById('brandWordmark');
            var lockBrand = document.getElementById('lockBrand');
            if (brand && lockBrand) lockBrand.innerHTML = brand.innerHTML;
            document.getElementById('lockPrompt').textContent = t('lockEnter');
            var bioBtn = document.getElementById('lockBioBtn');
            if (bioBtn) {
                bioBtn.style.display = (lockCfg.bio && bioAvailable) ? 'inline-flex' : 'none';
                bioBtn.setAttribute('aria-label', t('lockUseBio'));
            }
            renderLockDots();
            updateLockWait();
            document.getElementById('lockScreen').style.display = 'flex';
            if (lockCfg.bio && bioAvailable) tryBioUnlock(true);
        }

        function hideLockScreen() {
            lockUnlocked = true;
            lockBuffer = '';
            document.getElementById('lockScreen').style.display = 'none';
            setLockMsg('', false);
        }

        function lockPress(d) {
            if (lockUnlocked || lockBusy || !lockCfg) return;
            if (lockWaitSeconds() > 0) { updateLockWait(); return; }
            if (lockBuffer.length >= lockCfg.len) return;
            lockBuffer += d;
            renderLockDots();
            if (lockBuffer.length === lockCfg.len) {
                lockBusy = true;
                hashPin(lockBuffer, lockCfg.salt, lockCfg.algo, function (h) {
                    lockBusy = false;
                    if (h && h === lockCfg.hash) {
                        clearFail();
                        hideLockScreen();
                    } else {
                        registerFail();
                        lockBuffer = '';
                        renderLockDots();
                        var dots = document.getElementById('lockDots');
                        dots.classList.remove('shake');
                        void dots.offsetWidth;
                        dots.classList.add('shake');
                        if (lockWaitSeconds() > 0) updateLockWait(); else setLockMsg(t('lockWrong'), true);
                    }
                });
            }
        }

        function lockBack() {
            if (lockUnlocked || lockBusy) return;
            lockBuffer = lockBuffer.slice(0, -1);
            renderLockDots();
        }

        // ---- Biometria (WebAuthn, autenticador do aparelho) ----
        function b64Encode(buf) {
            var str = '';
            new Uint8Array(buf).forEach(function (b) { str += String.fromCharCode(b); });
            return btoa(str);
        }
        function b64Decode(str) {
            var bin = atob(str);
            var a = new Uint8Array(bin.length);
            for (var i = 0; i < bin.length; i++) a[i] = bin.charCodeAt(i);
            return a;
        }

        function detectBio() {
            var okCtx = window.isSecureContext && (location.protocol === 'https:' || location.hostname === 'localhost');
            if (!okCtx || !window.PublicKeyCredential || !navigator.credentials) {
                bioAvailable = false;
                renderLockSettings();
                return;
            }
            PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable().then(function (ok) {
                bioAvailable = Boolean(ok);
                renderLockSettings();
                if (bioAvailable && lockCfg && lockCfg.bio && !lockUnlocked) showLockScreen();
            }, function () { bioAvailable = false; renderLockSettings(); });
        }

        function enableBio() {
            try {
                navigator.credentials.create({
                    publicKey: {
                        challenge: crypto.getRandomValues(new Uint8Array(32)),
                        rp: { name: 'Zel\u00f4', id: location.hostname },
                        user: { id: crypto.getRandomValues(new Uint8Array(16)), name: 'zelo', displayName: 'Zel\u00f4' },
                        pubKeyCredParams: [{ type: 'public-key', alg: -7 }, { type: 'public-key', alg: -257 }],
                        authenticatorSelection: { authenticatorAttachment: 'platform', userVerification: 'required', residentKey: 'discouraged' },
                        timeout: 60000,
                        attestation: 'none'
                    }
                }).then(function (cred) {
                    lockCfg.bio = { id: b64Encode(cred.rawId) };
                    saveLockCfg();
                    renderLockSettings();
                }).catch(function () { showToast(t('bioFailToast')); });
            } catch (e) {
                showToast(t('bioFailToast'));
            }
        }

        function tryBioUnlock(silent) {
            if (!lockCfg || !lockCfg.bio) return;
            try {
                navigator.credentials.get({
                    publicKey: {
                        challenge: crypto.getRandomValues(new Uint8Array(32)),
                        rpId: location.hostname,
                        allowCredentials: [{ type: 'public-key', id: b64Decode(lockCfg.bio.id) }],
                        userVerification: 'required',
                        timeout: 60000
                    }
                }).then(function () {
                    clearFail();
                    hideLockScreen();
                }).catch(function () {
                    if (!silent) setLockMsg(t('bioFailToast'), true);
                });
            } catch (e) {
                if (!silent) setLockMsg(t('bioFailToast'), true);
            }
        }

        // ---- Configuracoes do bloqueio ----
        function renderLockSettings() {
            var box = document.getElementById('lockButtons');
            if (!box) return;
            var on = Boolean(lockCfg);
            var badge = document.getElementById('lockStatusBadge');
            var status = document.getElementById('lockStatusText');
            if (badge) {
                badge.textContent = on ? t('lockOn') : t('lockOff');
                badge.className = 'badge ' + (on ? 'badge-emerald' : 'badge-slate');
            }
            if (status) status.textContent = on ? t('lockStatusOn') : t('lockStatusOff');
            var sec = 'class="btn-secondary" style="width:100%; padding:11px 12px;"';
            var html = '';
            if (!on) {
                html += '<button type="button" class="btn btn-primary" data-action="lock-setup">' + escapeHtml(t('lockSetPin')) + '</button>';
            } else {
                html += '<button type="button" ' + sec + ' data-action="lock-now">' + escapeHtml(t('lockNow')) + '</button>';
                if (bioAvailable) {
                    html += '<button type="button" ' + sec + ' data-action="lock-bio-toggle">' + escapeHtml(lockCfg.bio ? t('lockBioDisable') : t('lockBioEnable')) + '</button>';
                } else {
                    html += '<div class="card-sub" style="font-size: 12px;">' + escapeHtml(t('lockBioUnavailable')) + '</div>';
                }
                html += '<button type="button" ' + sec + ' data-action="lock-change">' + escapeHtml(t('lockChangePin')) + '</button>';
                html += '<button type="button" class="btn-soft-danger" style="width:100%; padding:11px 12px;" data-action="lock-remove">' + escapeHtml(t('lockRemove')) + '</button>';
            }
            box.innerHTML = html;
        }

        function openPinModal(mode) {
            pinMode = mode;
            var titles = { set: 'pinModalSet', change: 'pinModalChange', remove: 'pinModalRemove' };
            document.getElementById('pinModalTitle').textContent = t(titles[mode]);
            document.getElementById('pinCurrentWrap').style.display = mode === 'set' ? 'none' : 'block';
            document.getElementById('pinNewWrap').style.display = mode === 'remove' ? 'none' : 'block';
            document.getElementById('pinConfirmWrap').style.display = mode === 'remove' ? 'none' : 'block';
            ['pinCurrentInput', 'pinNewInput', 'pinConfirmInput'].forEach(function (id) { document.getElementById(id).value = ''; });
            document.getElementById('pinError').textContent = '';
            openModal('pinModal');
        }

        function initLock() {
            loadLockCfg();
            if (lockCfg) {
                showLockScreen();
            } else {
                idbGet(LOCK_KEY, function (v) {
                    if (!v) return;
                    try {
                        var c = JSON.parse(v);
                        if (c && c.hash && c.salt && c.len) {
                            lockCfg = c;
                            SafeStorage.setItem(LOCK_KEY, v);
                            showLockScreen();
                            renderLockSettings();
                        }
                    } catch (e) { /* ignora */ }
                });
            }
            detectBio();
            document.addEventListener('visibilitychange', function () {
                if (document.visibilityState === 'hidden') {
                    lastHiddenAt = Date.now();
                    return;
                }
                if (lockCfg && lockUnlocked && lastHiddenAt && Date.now() - lastHiddenAt >= LOCK_AFTER_MS) {
                    showLockScreen();
                }
                // o dia pode ter mudado: atualiza receitas/despesas fixas com dia de ativacao
                try { renderAll(); } catch (e) { /* ignora */ }
            });
            document.addEventListener('keydown', function (ev) {
                if (lockUnlocked) return;
                if (/^\d$/.test(ev.key)) lockPress(ev.key);
                else if (ev.key === 'Backspace') lockBack();
            });
        }

        // =====================================================================
        // DIAGNOSTICO
        // =====================================================================
        var DIAG_WEIGHT = { bad: 0, warn: 1, info: 2, good: 3 };
        var DIAG_COLOR = { bad: '#e11d48', warn: '#f59e0b', info: '#6d28d9', good: '#059669' };

        function getRecentMonthStats(count) {
            var start = getFirstRecordMonth();
            var out = [];
            if (start === null) return out;
            var from = addMonths(appState.currentMonth, -(count - 1));
            if (compareYYYYMM(from, start) < 0) from = start;
            var cur = from;
            var guard = 0;
            while (compareYYYYMM(cur, appState.currentMonth) <= 0 && guard < 24) {
                var sm = getMonthSummary(cur);
                out.push({ ym: cur, income: sm.income, expense: sm.expense, balance: sm.balance });
                cur = addMonths(cur, 1);
                guard++;
            }
            return out;
        }

        function buildDiagnosis() {
            var ym = appState.currentMonth;
            var sum = getMonthSummary(ym);
            var findings = [];
            function add(level, text) { findings.push({ level: level, text: text }); }

            var hasData = sum.income > 0 || sum.expense > 0 || sum.pendingExpenses.length > 0 || sum.pendingIncomes.length > 0;
            if (!hasData) return { empty: true, findings: [], status: null };

            var start = getFirstRecordMonth();
            var stats = getRecentMonthStats(6);

            // 1. Taxa de economia
            if (sum.income > 0) {
                var rate = (sum.balance / sum.income) * 100;
                var pr = Math.round(rate);
                if (rate >= 20) add('good', t('dgSaveGood', { p: pr }));
                else if (rate >= 10) add('info', t('dgSaveOk', { p: pr }));
                else if (rate >= 0) add('warn', t('dgSaveLow', { p: pr }));
                else add('bad', t('dgSaveNeg', { v: formatBRL(-sum.balance) }));
            } else if (sum.expense > 0) {
                add('bad', t('dgNoIncome'));
            }

            // 2. Maior categoria
            var cats = {};
            sum.expenses.forEach(function (e) { cats[e.category] = (cats[e.category] || 0) + e.amount; });
            var top = null;
            Object.keys(cats).forEach(function (c) { if (!top || cats[c] > top.total) top = { category: c, total: cats[c] }; });
            if (top && sum.expense > 0) {
                var share = Math.round((top.total / sum.expense) * 100);
                var cname = translateCategory(top.category);
                if (share >= 40) add('warn', t('dgTopCat', { c: cname, p: share, v: formatBRL(top.total), s: formatBRL(top.total * 0.1) }));
                else add('info', t('dgTopCatInfo', { c: cname, p: share }));
            }

            // 3. Comparativo com o mes anterior
            var prevYm = addMonths(ym, -1);
            var prev = (start !== null && compareYYYYMM(prevYm, start) >= 0) ? getMonthSummary(prevYm) : null;
            if (prev && prev.expense > 0 && sum.expense > 0) {
                var change = ((sum.expense - prev.expense) / prev.expense) * 100;
                if (change >= 15) add('warn', t('dgSpendUp', { p: Math.round(change) }));
                else if (change <= -10) add('good', t('dgSpendDown', { p: Math.round(-change) }));
                var prevCats = {};
                prev.expenses.forEach(function (e) { prevCats[e.category] = (prevCats[e.category] || 0) + e.amount; });
                var bestUp = null;
                Object.keys(cats).forEach(function (c) {
                    var inc = cats[c] - (prevCats[c] || 0);
                    if (inc > 0 && (!bestUp || inc > bestUp.inc)) bestUp = { c: c, inc: inc };
                });
                if (bestUp && bestUp.inc >= Math.max(50, prev.expense * 0.1)) {
                    add('warn', t('dgCatUp', { c: translateCategory(bestUp.c), v: formatBRL(bestUp.inc) }));
                }
            }

            // 4. Compromissos fixos e parcelas
            var fixed = 0;
            sum.expenses.forEach(function (e) { if (e.recurring || e.activeInstallment) fixed += e.amount; });
            if (sum.income > 0 && fixed > 0) {
                var fp = Math.round((fixed / sum.income) * 100);
                if (fp >= 60) add('warn', t('dgFixedHigh', { p: fp }));
                else if (fp <= 40) add('good', t('dgFixedGood', { p: fp }));
            }
            var futureInst = 0;
            appState.transactions.forEach(function (tx) {
                if (tx.type === 'expense' && tx.installmentGroupId && compareYYYYMM(tx.month, ym) > 0) futureInst += tx.amount;
            });
            if (futureInst > 0) add('info', t('dgInstFuture', { v: formatBRL(futureInst) }));

            // 5. Tendencia
            var streak = 0;
            for (var i = stats.length - 1; i >= 0; i--) {
                if (stats[i].balance < 0) streak++; else break;
            }
            if (streak >= 2) add('bad', t('dgNegStreak', { n: streak }));
            if (stats.length >= 2) {
                var avgSur = stats.reduce(function (a, b) { return a + b.balance; }, 0) / stats.length;
                if (avgSur > 0) add('info', t('dgAvgSurplus', { v: formatBRL(avgSur) }));
                else add('warn', t('dgNoSurplus'));
            }

            // 6. Reserva de emergencia
            var wealth = getAccumulatedWealthUntil(ym);
            var expStats = stats.filter(function (x) { return x.expense > 0; });
            var avgExp = expStats.length ? expStats.reduce(function (a, b) { return a + b.expense; }, 0) / expStats.length : 0;
            if (avgExp > 0) {
                var months = wealth.grandTotal / avgExp;
                var mTxt = months.toFixed(1).replace('.', decSep());
                if (months < 1) add('warn', t('dgReserveNone'));
                else if (months < 3) add('warn', t('dgReserveLow', { n: mTxt }));
                else if (months < 6) add('good', t('dgReserveOk', { n: mTxt }));
                else add('good', t('dgReserveGood', { n: mTxt }));
            }

            // 7. Renda passiva e concentracao
            if (sum.dividends > 0 && sum.expense > 0) {
                var cover = Math.round((sum.dividends / sum.expense) * 100);
                add(cover >= 100 ? 'good' : 'info', t('dgPassive', { p: cover }));
            }
            if (appState.investments.length >= 2) {
                var totInc = 0;
                var topInv = null;
                appState.investments.forEach(function (inv) {
                    var inc = getTotalQuotas(inv) * safeNum(inv.dividendPerShare, 0, 0);
                    totInc += inc;
                    if (!topInv || inc > topInv.inc) topInv = { name: inv.name, inc: inc };
                });
                if (totInc > 0 && topInv && (topInv.inc / totInc) > 0.5) {
                    add('warn', t('dgConcentration', { n: topInv.name, p: Math.round((topInv.inc / totInc) * 100) }));
                }
            }
            if (!appState.investments.length && sum.balance > 0) add('info', t('dgInvestHint'));

            // 8. Metas
            var goals = appState.goals || [];
            var open = goals.filter(function (g) { return g.reserved < g.target; });
            var focus = null;
            for (var gi = 0; gi < open.length; gi++) { if (open[gi].main) { focus = open[gi]; break; } }
            if (!focus && open.length) focus = open[0];
            if (focus) {
                var avgGoal = getAverageMonthlySurplus();
                var rem = focus.target - focus.reserved;
                if (avgGoal > 0 && Math.ceil(rem / avgGoal) <= 1200) {
                    add('info', t('dgGoalEta', { g: focus.name, v: formatBRL(rem), n: Math.ceil(rem / avgGoal) }));
                } else {
                    add('warn', t('dgGoalNoPace', { g: focus.name }));
                }
            }
            var cutoff = new Date();
            cutoff.setDate(cutoff.getDate() - 60);
            var cutIso = cutoff.getFullYear() + '-' + String(cutoff.getMonth() + 1).padStart(2, '0') + '-' + String(cutoff.getDate()).padStart(2, '0');
            for (var si = 0; si < open.length; si++) {
                var cts = open[si].contributions || [];
                if (cts.length && cts[cts.length - 1].date < cutIso) {
                    add('info', t('dgGoalStalled', { g: open[si].name }));
                    break;
                }
            }
            var reservedSum = goals.reduce(function (a, g) { return a + g.reserved; }, 0);
            if (reservedSum > 0 && reservedSum > wealth.grandTotal + 0.004) add('warn', t('dgGoalOver'));

            // 9. Fixas pendentes
            var pend = sum.pendingExpenses.length + sum.pendingIncomes.length;
            if (pend > 0) add('info', t('dgPending', { n: pend }));

            findings.sort(function (a, b) { return DIAG_WEIGHT[a.level] - DIAG_WEIGHT[b.level]; });
            var bad = findings.filter(function (x) { return x.level === 'bad'; }).length;
            var warn = findings.filter(function (x) { return x.level === 'warn'; }).length;
            var status = bad > 0 ? 'Alert' : (warn >= 2 ? 'Fair' : (warn === 1 ? 'Good' : 'Great'));
            return { empty: false, findings: findings, status: status };
        }

        var DIAG_BADGE = { Great: 'badge-emerald', Good: 'badge-indigo', Fair: 'badge-amber', Alert: 'badge-rose' };

        function diagRowHtml(f, compact) {
            return '<div style="display:flex; gap:9px; align-items:flex-start; padding:' + (compact ? '2px 0' : '9px 11px') + ';' + (compact ? '' : ' background:var(--bg-subtle); border:1px solid var(--border-soft); border-radius:11px;') + '">' +
                '<span style="margin-top:6px; flex-shrink:0; width:9px; height:9px; border-radius:50%; background:' + DIAG_COLOR[f.level] + ';"></span>' +
                '<span style="font-size:' + (compact ? '12.5px' : '13px') + '; line-height:1.45; color:var(--title);">' + escapeHtml(f.text) + '</span>' +
            '</div>';
        }

        function renderDiagnosisCard() {
            var box = document.getElementById('diagSummary');
            var badge = document.getElementById('diagStatusBadge');
            var openBtn = document.getElementById('diagOpenBtn');
            if (!box || !badge) return;
            var d = buildDiagnosis();
            if (d.empty) {
                box.innerHTML = '<div class="empty-box">' + escapeHtml(t('diagEmpty')) + '</div>';
                badge.textContent = '';
                badge.style.display = 'none';
                if (openBtn) openBtn.style.display = 'none';
                return;
            }
            badge.style.display = '';
            badge.textContent = t('dgStatus' + d.status);
            badge.className = 'badge ' + DIAG_BADGE[d.status];
            if (openBtn) openBtn.style.display = d.findings.length > 1 ? '' : 'none';
            box.innerHTML = d.findings.slice(0, 1).map(function (f) { return diagRowHtml(f, true); }).join('');
        }

        function openDiagnosisModal() {
            var d = buildDiagnosis();
            var badge = document.getElementById('diagModalBadge');
            document.getElementById('diagModalMonth').textContent = formatMonthMMYYYY(appState.currentMonth);
            if (d.empty) {
                badge.style.display = 'none';
                document.getElementById('diagFullList').innerHTML = '<div class="empty-box">' + escapeHtml(t('diagEmpty')) + '</div>';
            } else {
                badge.style.display = '';
                badge.textContent = t('dgStatus' + d.status);
                badge.className = 'badge ' + DIAG_BADGE[d.status];
                document.getElementById('diagFullList').innerHTML = d.findings.map(function (f) { return diagRowHtml(f, false); }).join('');
            }
            openModal('diagModal');
        }

        function buildDiagnosisText() {
            var wasPrivate = uiFlags.privacyMode;
            uiFlags.privacyMode = false;
            var text = '';
            try {
                var d = buildDiagnosis();
                text = document.title + ' - ' + t('diagTitle') + ' ' + formatMonthMMYYYY(appState.currentMonth);
                if (d.empty) {
                    text += '\n' + t('diagEmpty');
                } else {
                    text += ' (' + t('dgStatus' + d.status) + ')';
                    d.findings.forEach(function (f) { text += '\n- ' + f.text; });
                }
            } finally {
                uiFlags.privacyMode = wasPrivate;
            }
            return text;
        }

        function copyDiagnosis() {
            var text = buildDiagnosisText();
            function done(ok) { showToast(ok ? t('toastCopied') : t('toastCopyManual')); }
            if (navigator.clipboard && navigator.clipboard.writeText) {
                navigator.clipboard.writeText(text).then(function () { done(true); }, function () { done(fallbackCopyText(text)); });
            } else {
                done(fallbackCopyText(text));
            }
        }

        // =====================================================================
        // AJUDA (FAQ)
        // =====================================================================
        var FAQ_SECTIONS = [
            { title: 'faqSecInstall', install: true },
            { title: 'faqSecNav', items: [1, 2] },
            { title: 'faqSecExp', items: [3, 4, 5, 6, 17] },
            { title: 'faqSecInv', items: [7, 8, 9] },
            { title: 'faqSecWealth', items: [10, 11, 12] },
            { title: 'faqSecSec', items: [13, 14, 15, 16] }
        ];

        function faqItemHtml(question, answerHtml) {
            return '<details class="faq-item"><summary><span>' + escapeHtml(question) + '</span>' +
                '<svg class="faq-chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 12 15 18 9"/></svg>' +
                '</summary><div class="faq-answer">' + answerHtml + '</div></details>';
        }

        function renderHelpFaq() {
            var box = document.getElementById('helpFaqList');
            if (!box) return;
            var html = '';
            FAQ_SECTIONS.forEach(function (sec) {
                html += '<div class="faq-section">' + escapeHtml(t(sec.title)) + '</div>';
                if (sec.install) {
                    var steps = function (prefix) {
                        var li = '';
                        for (var i = 1; i <= 4; i++) li += '<li>' + escapeHtml(t(prefix + i)) + '</li>';
                        return '<ol>' + li + '</ol>';
                    };
                    var ans = '<div class="faq-sub">' + escapeHtml(t('helpAndroid')) + '</div>' + steps('helpStep') +
                        '<div class="faq-sub">' + escapeHtml(t('helpIphone')) + '</div>' + steps('helpIosStep') +
                        '<div style="margin-top:6px;">' + escapeHtml(t('helpDone')) + '</div>';
                    html += faqItemHtml(t('faqInstallQ'), ans);
                } else {
                    sec.items.forEach(function (n) {
                        html += faqItemHtml(t('faqQ' + n), escapeHtml(t('faqA' + n)));
                    });
                }
            });
            box.innerHTML = html;
        }

        function renderAll() {
            document.body.classList.toggle('has-data', appState.transactions.length > 0);
            renderDaily();
            var banner = document.getElementById('runtimeErrorBanner');
            if (banner) banner.classList.remove('is-visible');

            var summary = getMonthSummary(appState.currentMonth);
            renderInvestTab();
            renderExpensesTab(summary);
            renderOverviewTab(summary);
            renderIncomeTab(summary);
            renderWealthTab();
            renderGoalsUI();
            renderAllocationCard();
            renderDiagnosisCard();
            try { document.dispatchEvent(new CustomEvent('zelo:rendered')); } catch (e) { /* ignora */ }
        }

        // =====================================================================
        // PARSER INTELIGENTE DE MENSAGENS E INVESTIMENTOS
        // =====================================================================
        function normDesc(str) {
            return String(str == null ? '' : str).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\s+/g, ' ').trim();
        }

        // Aprende a categoria escolhida manualmente para este nome
        function learnCategory(desc, cat) {
            var key = normDesc(desc);
            if (!key || !CATEGORIES[cat] || key === normDesc(t('exTypeExpense'))) return;
            if (!appState.categoryRules) appState.categoryRules = {};
            delete appState.categoryRules[key]; // a escolha mais recente fica por último
            appState.categoryRules[key] = cat;
            var keys = Object.keys(appState.categoryRules);
            if (keys.length > 500) delete appState.categoryRules[keys[0]];
        }

        function detectCategory(desc) {
            var learned = appState.categoryRules ? appState.categoryRules[normDesc(desc)] : null;
            if (learned && CATEGORIES[learned]) return learned;
            var first = normDesc(desc).split(' ')[0], rules = appState.categoryRules || {}, keys = Object.keys(rules);
            for (var r = keys.length - 1; first.length >= 3 && r >= 0; r--) {
                if (keys[r].split(' ')[0] === first && CATEGORIES[rules[keys[r]]]) return rules[keys[r]];
            }
            var low = String(desc || '').toLowerCase();
            for (var i = 0; i < KEYWORD_RULES.length; i++) {
                var rule = KEYWORD_RULES[i];
                for (var k = 0; k < rule.words.length; k++) {
                    if (low.indexOf(rule.words[k]) > -1) return rule.cat;
                }
            }
            return 'Outros';
        }

        function upsertInvestmentQuota(ticker, addInitialQty, addPurchasedQty, dividendPerShare) {
            var cleanTicker = window.zeloTicker(sanitizePlainText(ticker, 24), appState.investments);
            if (!cleanTicker) return;
            var initAdd = safeNum(addInitialQty, 0, 0, 1e9);
            var boughtAdd = safeNum(addPurchasedQty, 0, 0, 1e9);

            for (var i = 0; i < appState.investments.length; i++) {
                if (appState.investments[i].name === cleanTicker) {
                    appState.investments[i].initialQuantity = Number((safeNum(appState.investments[i].initialQuantity, 0) + initAdd).toFixed(4));
                    appState.investments[i].purchasedQuantity = Number((safeNum(appState.investments[i].purchasedQuantity, 0) + boughtAdd).toFixed(4));
                    if (initAdd + boughtAdd > 0) {
                        if (!Array.isArray(appState.investments[i].lots)) appState.investments[i].lots = [];
                        appState.investments[i].lots.push({ month: appState.currentMonth, qty: Number((initAdd + boughtAdd).toFixed(4)) });
                        if (!isValidYYYYMM(appState.investments[i].startMonth) || compareYYYYMM(appState.currentMonth, appState.investments[i].startMonth) < 0) {
                            appState.investments[i].startMonth = appState.currentMonth;
                        }
                    }
                    if (dividendPerShare !== null && dividendPerShare !== undefined && !isNaN(dividendPerShare) && dividendPerShare >= 0) {
                        appState.investments[i].dividendPerShare = Number(dividendPerShare.toFixed(4));
                    }
                    return;
                }
            }

            appState.investments.unshift({
                id: uid('inv'),
                name: cleanTicker,
                startMonth: appState.currentMonth,
                lots: (initAdd + boughtAdd) > 0 ? [{ month: appState.currentMonth, qty: Number((initAdd + boughtAdd).toFixed(4)) }] : [],
                initialQuantity: Number(initAdd.toFixed(4)),
                purchasedQuantity: Number(boughtAdd.toFixed(4)),
                dividendPerShare: dividendPerShare !== null && dividendPerShare !== undefined && !isNaN(dividendPerShare) ? Number(dividendPerShare.toFixed(4)) : 0
            });
        }

        function parseSingleSegment(segment, forcedCat, defaultInstallments) {
            var seg = sanitizePlainText(segment, 160);
            if (!seg) return null;

            var tokens = seg.split(/\s+/);
            if (tokens.length < 2) return null;

            var firstTok = window.zeloTicker(tokens[0], appState.investments);
            var owned = appState.investments.some(function (i) { return i.name === firstTok; });
            if (owned || /^[A-Z]{4}11[A-Z]?$/.test(firstTok)) {
                var unitPrice = parseBRNumber(tokens[1]);
                var qtyBought = tokens[2] ? parseBRNumber(tokens[2]) : 1;
                if (!isNaN(unitPrice) && unitPrice > 0) {
                    var validQty = !isNaN(qtyBought) && qtyBought > 0 ? qtyBought : 1;
                    var totalCost = Number((unitPrice * validQty).toFixed(2));
                    return {
                        kind: 'investment_buy',
                        ticker: firstTok,
                        quantity: validQty,
                        unitPrice: unitPrice,
                        amount: totalCost,
                        description: firstTok + ' (' + formatQty(validQty) + 'x ' + formatBRL(unitPrice) + ')'
                    };
                }
            }

            var installments = Math.min(120, Math.max(1, parseInt(defaultInstallments, 10) || 1));
            var descTokens = [];
            var numericTokens = [];

            for (var i = 0; i < tokens.length; i++) {
                var tok = tokens[i];
                var instMatch = tok.match(/^(\d{1,3})x$/i) || tok.match(/^1\/(\d{1,3})$/);
                if (instMatch) {
                    installments = Math.min(120, Math.max(1, parseInt(instMatch[1], 10) || 1));
                    continue;
                }
                var numVal = parseBRNumber(tok);
                if (!isNaN(numVal) && /^[\d.,]+$/.test(tok.replace(/R\$/i, ''))) {
                    numericTokens.push(numVal);
                } else {
                    descTokens.push(tok);
                }
            }

            if (!numericTokens.length) return null;

            var amount = numericTokens[0];
            if (numericTokens.length >= 2 && numericTokens[1] > 0 && numericTokens[1] <= 1000 && Number.isInteger(numericTokens[1])) {
                amount = Number((numericTokens[0] * numericTokens[1]).toFixed(2));
            } else {
                amount = Number(amount.toFixed(2));
            }

            if (amount <= 0) return null;

            var desc = descTokens.join(' ').trim() || t('exTypeExpense');
            var cat = forcedCat && forcedCat !== 'AUTO' ? forcedCat : detectCategory(desc);

            return {
                kind: 'expense',
                description: desc,
                amount: amount,
                category: cat,
                installments: installments
            };
        }

        function parseMultiMessage(rawText, forcedCat, defaultInstallments) {
            var parts = String(rawText || '').split(';');
            var results = [];
            for (var i = 0; i < parts.length; i++) {
                var item = parseSingleSegment(parts[i], forcedCat, defaultInstallments);
                if (item) results.push(item);
            }
            return results;
        }

        // =====================================================================
        // TOAST E MODAIS
        // =====================================================================
        var toastTimer = null;
        function showToast(message) {
            var box = document.getElementById('toastBox');
            if (!box) return;
            if (toastTimer) { clearTimeout(toastTimer); toastTimer = null; }
            box.innerHTML = '';
            var el = document.createElement('div');
            el.className = 'toast-msg';
            el.textContent = message;
            box.appendChild(el);
            toastTimer = setTimeout(function () {
                if (el && el.parentNode) el.parentNode.removeChild(el);
                toastTimer = null;
            }, 2200);
        }

        function openModal(modalId) {
            closeAllOverlays();
            var el = document.getElementById(modalId);
            if (!el) return;
            el.style.display = 'flex';
            el.classList.add('is-open');
        }

        function closeModal(modalId) {
            var el = document.getElementById(modalId);
            if (!el) return;
            el.classList.remove('is-open');
            el.style.display = 'none';
        }

        function closeAllOverlays() {
            var modals = document.querySelectorAll('.modal-backdrop');
            for (var i = 0; i < modals.length; i++) {
                modals[i].classList.remove('is-open');
                modals[i].style.display = 'none';
            }
            var menu = document.getElementById('headerDropdownMenu');
            if (menu) {
                menu.classList.remove('is-open');
                menu.style.display = 'none';
            }
            var menuBtn = document.getElementById('btnMoreMenu');
            if (menuBtn) {
                menuBtn.setAttribute('aria-expanded', 'false');
            }
        }

        function openEditEntity(kind, id) {
            document.getElementById('editEntityKind').value = kind;
            document.getElementById('editEntityId').value = id;

            var txFields = document.getElementById('editTxFields');
            var invFields = document.getElementById('editInvFields');

            if (kind === 'investment') {
                var inv = null;
                for (var i = 0; i < appState.investments.length; i++) {
                    if (appState.investments[i].id === id) { inv = appState.investments[i]; break; }
                }
                if (!inv) return;

                document.getElementById('editModalHeading').textContent = t('editModalAsset');
                document.getElementById('editTitleLabel').textContent = t('lblTickerShort');
                document.getElementById('editTitleInput').value = inv.name;
                document.getElementById('editInvInitQuotas').value = String(safeNum(inv.initialQuantity, 0)).replace('.', decSep());
                document.getElementById('editInvBoughtQuotas').value = String(safeNum(inv.purchasedQuantity, 0)).replace('.', decSep());
                document.getElementById('editInvDividend').value = String(safeNum(inv.dividendPerShare, 0)).replace('.', decSep());
                document.getElementById('editInvPayDay').value = inv.payDay || '';

                txFields.style.display = 'none';
                invFields.style.display = 'block';
                openModal('editEntityModal');
                return;
            }

            var tx = null;
            for (var k = 0; k < appState.transactions.length; k++) {
                if (appState.transactions[k].id === id) { tx = appState.transactions[k]; break; }
            }
            if (!tx) return;

            document.getElementById('editModalHeading').textContent = tx.type === 'income' ? t('editModalIncome') : t('editModalExpense');
            document.getElementById('editTitleLabel').textContent = t('lblDescription');
            document.getElementById('editTitleInput').value = tx.description;
            document.getElementById('editAmountInput').value = tx.amount.toFixed(2).replace('.', decSep());
            document.getElementById('editRecurringCheck').checked = Boolean(tx.recurring);
            document.getElementById('editDueDayInput').value = tx.dueDay || '';
            document.getElementById('editDueDayWrap').style.display = tx.recurring ? 'block' : 'none';
            // data do lançamento, forma de pagamento e cartão
            var dBase = tx.installmentGroupId ? addMonths(tx.month, -((tx.installmentIndex || 1) - 1)) : tx.month;
            var dInit = tx.date || (dBase + '-01');
            var dEl = document.getElementById('editDateInput');
            dEl.value = dInit;
            dEl.setAttribute('data-initial', dInit);
            payUI.edit = { pay: (tx.type === 'expense' && tx.payment === 'credit') ? 'credit' : 'cash', cardId: tx.cardId || null };
            dEl.setAttribute('data-initial-pay', payUI.edit.pay + ':' + (payUI.edit.cardId || ''));
            document.getElementById('editPayWrap').hidden = tx.type !== 'expense';
            document.getElementById('editGroupHint').hidden = !(tx.installmentGroupId && (tx.totalInstallments || 1) > 1);
            renderPaymentUI('edit');

            var catSel = document.getElementById('editCategorySelect');
            if (tx.type === 'income') {
                var incKeys = ['Sal\u00e1rio', 'Freelance', 'Extra', 'Outros'];
                var iHtml = '';
                for (var ic = 0; ic < incKeys.length; ic++) {
                    iHtml += '<option value="' + incKeys[ic] + '">' + escapeHtml(translateCategory(incKeys[ic])) + '</option>';
                }
                catSel.innerHTML = iHtml;
            } else {
                var cHtml = '';
                var cKeys = Object.keys(CATEGORIES);
                for (var c = 0; c < cKeys.length; c++) {
                    cHtml += '<option value="' + escapeHtml(cKeys[c]) + '">' + escapeHtml(translateCategory(cKeys[c])) + '</option>';
                }
                catSel.innerHTML = cHtml;
            }
            catSel.value = tx.category;

            txFields.style.display = 'block';
            invFields.style.display = 'none';
            openModal('editEntityModal');
        }

        function renderMonthPickerGrid() {
            var yearEl = document.getElementById('pickerYearLabel');
            var gridEl = document.getElementById('pickerMonthGrid');
            if (!yearEl || !gridEl) return;

            yearEl.textContent = String(uiFlags.pickerYear);
            var activeYm = appState.currentMonth;
            var html = '';

            for (var m = 1; m <= 12; m++) {
                var mm = String(m).padStart(2, '0');
                var ym = uiFlags.pickerYear + '-' + mm;
                var isCur = ym === activeYm;
                html += '<button type="button" data-pick-ym="' + ym + '" style="padding:11px 6px; border-radius:12px; border:1px solid ' +
                    (isCur ? '#6d28d9' : 'var(--border-soft)') + '; background:' + (isCur ? '#6d28d9' : 'var(--bg-subtle)') + '; color:' +
                    (isCur ? '#ffffff' : 'var(--text-main)') + '; font-family:var(--font-serif); font-size:13.5px; font-weight:600; cursor:pointer; touch-action:manipulation;">' +
                    mm + '/' + uiFlags.pickerYear + '</button>';
            }
            gridEl.innerHTML = html;
        }

        // =====================================================================
        // EXPORTACAO EXCEL (.XLS), CSV E BACKUP JSON / APP LOCAL
        // =====================================================================
        function openEmbedExportFallback(content, filename, mimeType) {
            var titleEl = document.getElementById('embedExportTitle');
            var subEl = document.getElementById('embedExportSubtitle');
            var areaEl = document.getElementById('embedExportTextarea');
            var linkEl = document.getElementById('linkDataUriDownload');

            if (titleEl) titleEl.textContent = filename;
            if (subEl) subEl.textContent = t('embedExportSub');
            if (areaEl) areaEl.value = String(content || '');

            if (linkEl) {
                var cleanMime = (mimeType || 'text/plain;charset=utf-8').split(';')[0].trim();
                linkEl.setAttribute('download', filename);
                linkEl.setAttribute('href', 'data:' + cleanMime + ';charset=utf-8,' + encodeURIComponent(String(content || '')));
            }

            openModal('embedExportModal');
        }

        function isMobileDevice() {
            return /Android|iPhone|iPad|iPod/i.test(navigator.userAgent || '') ||
                (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
        }

        // Entrega um arquivo: no celular tenta a folha de compartilhamento (abre no Excel, Planilhas, Arquivos...),
        // e usa o download normal como alternativa.
        function triggerFileDownload(content, filename, mimeType, binary) {
            var cleanMime = String(mimeType || 'application/octet-stream');
            var baseMime = cleanMime.split(';')[0];
            var blob = (content instanceof Blob) ? content : new Blob([content], { type: baseMime });
            var textFallback = binary ? null : String(content);

            function fallbackDownload() {
                try {
                    var url = URL.createObjectURL(blob);
                    var a = document.createElement('a');
                    a.href = url;
                    a.download = filename;
                    a.rel = 'noopener';
                    document.body.appendChild(a);
                    a.click();
                    document.body.removeChild(a);
                    setTimeout(function () { URL.revokeObjectURL(url); }, 4000);
                    if (IS_EMBEDDED && textFallback !== null) {
                        openEmbedExportFallback(textFallback, filename, cleanMime);
                    } else {
                    }
                } catch (err) {
                    if (textFallback !== null) openEmbedExportFallback(textFallback, filename, cleanMime);
                }
            }

            if (isMobileDevice() && typeof File === 'function' && navigator.share && navigator.canShare) {
                try {
                    var file = new File([blob], filename, { type: baseMime });
                    if (navigator.canShare({ files: [file] })) {
                        navigator.share({ files: [file], title: filename }).catch(function (err) {
                            if (!err || err.name !== 'AbortError') fallbackDownload();
                        });
                        return;
                    }
                } catch (e) { /* segue para o download normal */ }
            }
            fallbackDownload();
        }

        // =====================================================================
        // BACKUP EM JSON
        // =====================================================================
        function exportBackupJSON() {
            appState.language = uiFlags.language;
            appState.currencySymbol = uiFlags.currencySymbol;
            var payload = { app: 'Zelo', version: 1, exportedAt: new Date().toISOString(), data: appState };
            var stamp = new Date().toISOString().slice(0, 10);
            triggerFileDownload(JSON.stringify(payload, null, 2), 'Zelo_backup_' + stamp + '.json', 'application/json;charset=utf-8;');
        }

        var pendingBackup = null;

        function openBackupModal(data) {
            pendingBackup = data;
            var parts = [];
            var nTx = Array.isArray(data.transactions) ? data.transactions.length : 0;
            var nInv = Array.isArray(data.investments) ? data.investments.length : 0;
            var nGoals = Array.isArray(data.goals) ? data.goals.length : 0;
            if (nTx) parts.push(t('csvCountTx', { n: nTx }));
            if (nInv) parts.push(t('csvCountAsset', { n: nInv }));
            if (nGoals) parts.push(t('csvCountGoal', { n: nGoals }));
            if (safeNum(data.initialBalance, 0) !== 0) parts.push(t('csvCountInit'));
            document.getElementById('importBackupSummary').textContent = t('csvImportFound') + ' ' + (parts.length ? parts.join(', ') : '0');
            openModal('importBackupModal');
        }

        function applyBackup() {
            var d = pendingBackup;
            if (!d) return;
            if (!validateAndApplyParsedState(d)) {
                showToast(t('toastInvalidBackupStruct'));
                return;
            }
            pendingBackup = null;
            saveUiPreferences();
            saveState();
            closeModal('importBackupModal');
            applyStaticTranslations();
            switchTab(appState.activeTab);
            renderAll();
        }

        // =====================================================================
        // EXPORTACAO EXCEL (.XLSX REAL, ABRE NO CELULAR)
        // =====================================================================
        var crcTable = null;
        function crc32(bytes) {
            if (!crcTable) {
                crcTable = [];
                for (var n = 0; n < 256; n++) {
                    var c = n;
                    for (var k = 0; k < 8; k++) c = (c & 1) ? (0xEDB88320 ^ (c >>> 1)) : (c >>> 1);
                    crcTable[n] = c >>> 0;
                }
            }
            var crc = 0xFFFFFFFF;
            for (var i = 0; i < bytes.length; i++) crc = crcTable[(crc ^ bytes[i]) & 0xFF] ^ (crc >>> 8);
            return (crc ^ 0xFFFFFFFF) >>> 0;
        }

        function buildZipBlob(files, mime) {
            var enc = new TextEncoder();
            var parts = [];
            var central = [];
            var offset = 0;
            function u16(v) { return [v & 255, (v >> 8) & 255]; }
            function u32(v) { return [v & 255, (v >>> 8) & 255, (v >>> 16) & 255, (v >>> 24) & 255]; }
            files.forEach(function (f) {
                var name = enc.encode(f.name);
                var data = enc.encode(f.text);
                var crc = crc32(data);
                var local = [].concat(u32(0x04034b50), u16(20), u16(0x0800), u16(0), u16(0), u16(33), u32(crc), u32(data.length), u32(data.length), u16(name.length), u16(0));
                parts.push(new Uint8Array(local), name, data);
                var cen = [].concat(u32(0x02014b50), u16(20), u16(20), u16(0x0800), u16(0), u16(0), u16(33), u32(crc), u32(data.length), u32(data.length), u16(name.length), u16(0), u16(0), u16(0), u16(0), u32(0), u32(offset));
                central.push(new Uint8Array(cen), name);
                offset += local.length + name.length + data.length;
            });
            var cenSize = 0;
            central.forEach(function (c) { cenSize += c.length; });
            var end = new Uint8Array([].concat(u32(0x06054b50), u16(0), u16(0), u16(files.length), u16(files.length), u32(cenSize), u32(offset), u16(0)));
            return new Blob(parts.concat(central, [end]), { type: mime });
        }

        function xmlEsc(v) {
            return String(v == null ? '' : v)
                .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '')
                .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
        }

        function xlsxColName(i) {
            var n = '';
            i++;
            while (i > 0) {
                var r = (i - 1) % 26;
                n = String.fromCharCode(65 + r) + n;
                i = Math.floor((i - 1) / 26);
            }
            return n;
        }

        function xlsxSheetXml(rows, widths) {
            var x = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">';
            if (widths) {
                x += '<cols>' + widths.map(function (w, i) {
                    return '<col min="' + (i + 1) + '" max="' + (i + 1) + '" width="' + w + '" customWidth="1"/>';
                }).join('') + '</cols>';
            }
            x += '<sheetData>';
            rows.forEach(function (row, ri) {
                if (!row.length) return;
                x += '<row r="' + (ri + 1) + '">';
                row.forEach(function (cell, ci) {
                    if (cell === null || cell === undefined || cell === '') return;
                    var c = (typeof cell === 'object') ? cell : { v: cell };
                    var ref = xlsxColName(ci) + (ri + 1);
                    var st = c.s || 0;
                    if (typeof c.v === 'number' && isFinite(c.v)) {
                        x += '<c r="' + ref + '" s="' + st + '"><v>' + c.v + '</v></c>';
                    } else {
                        x += '<c r="' + ref + '" s="' + st + '" t="inlineStr"><is><t xml:space="preserve">' + xmlEsc(c.v) + '</t></is></c>';
                    }
                });
                x += '</row>';
            });
            return x + '</sheetData></worksheet>';
        }

        function exportMonthExcelXLSX() {
            var ym = appState.currentMonth;
            var sum = getMonthSummary(ym);
            var mLabel = formatMonthMMYYYY(ym);
            function B(v) { return { v: v, s: 1 }; }
            function M(n) { return { v: Number(Number(n).toFixed(2)), s: 2 }; }

            var rows1 = [
                [B(document.title + ' - ' + t('exSummaryWord') + ' ' + mLabel)],
                [],
                [B(t('navIncome')), B(t('navExpenses')), B(t('ovMonthBalance'))],
                [M(sum.income), M(sum.expense), M(sum.balance)],
                [],
                [B(t('exColType')), B(t('exColDesc')), B(t('exColCat')), B(t('exColMonth')), B(t('exColValue')), B(t('exColDate')), B(t('exColPay'))]
            ];
            if (sum.dividends > 0) {
                rows1.push([t('exTypeIncome'), t('dividendsTitle'), translateCategory('Investimentos'), mLabel, M(sum.dividends)]);
            }
            sum.incomes.forEach(function (inc) {
                rows1.push([t('exTypeIncome'), inc.description, translateCategory(inc.category), mLabel, M(inc.amount), inc.date ? fmtEntryDate(inc.date, true) : '', '']);
            });
            sum.expenses.forEach(function (exp) {
                rows1.push([t('exTypeExpense'), exp.description, translateCategory(exp.category), mLabel, M(-exp.amount), exp.date ? fmtEntryDate(exp.date, true) : '', exp.payment === 'credit' ? creditTagText(exp) : t('payCash')]);
            });

            var rows2 = [[B(t('exColAsset')), B(t('lblInitQuotas')), B(t('lblBoughtQuotas')), B(t('exColTotalQ')), B(t('exColDivQ')), B(t('exColMonthlyYield'))]];
            appState.investments.forEach(function (inv) {
                var q = getTotalQuotas(inv);
                rows2.push([inv.name, safeNum(inv.initialQuantity, 0), safeNum(inv.purchasedQuantity, 0), q, M(safeNum(inv.dividendPerShare, 0)), M(q * safeNum(inv.dividendPerShare, 0))]);
            });

            var name1 = xmlEsc(t('exSummaryWord').replace(/[\\\/?*\[\]:]/g, ' ').slice(0, 31));
            var name2 = xmlEsc(t('exPortfolioTitle').replace(/[\\\/?*\[\]:]/g, ' ').slice(0, 31));
            var NS = 'http://schemas.openxmlformats.org/spreadsheetml/2006/main';
            var RNS = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships';
            var head = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>';

            var files = [
                { name: '[Content_Types].xml', text: head + '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/><Override PartName="/xl/worksheets/sheet2.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/></Types>' },
                { name: '_rels/.rels', text: head + '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="' + RNS + '/officeDocument" Target="xl/workbook.xml"/></Relationships>' },
                { name: 'xl/workbook.xml', text: head + '<workbook xmlns="' + NS + '" xmlns:r="' + RNS + '"><sheets><sheet name="' + name1 + '" sheetId="1" r:id="rId1"/><sheet name="' + name2 + '" sheetId="2" r:id="rId2"/></sheets></workbook>' },
                { name: 'xl/_rels/workbook.xml.rels', text: head + '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="' + RNS + '/worksheet" Target="worksheets/sheet1.xml"/><Relationship Id="rId2" Type="' + RNS + '/worksheet" Target="worksheets/sheet2.xml"/><Relationship Id="rId3" Type="' + RNS + '/styles" Target="styles.xml"/></Relationships>' },
                { name: 'xl/styles.xml', text: head + '<styleSheet xmlns="' + NS + '"><numFmts count="1"><numFmt numFmtId="164" formatCode="#,##0.00"/></numFmts><fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><name val="Calibri"/></font></fonts><fills count="2"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill></fills><borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="3"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/><xf numFmtId="0" fontId="1" fillId="0" borderId="0" xfId="0" applyFont="1"/><xf numFmtId="164" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1"/></cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>' },
                { name: 'xl/worksheets/sheet1.xml', text: xlsxSheetXml(rows1, [16, 34, 18, 12, 14]) },
                { name: 'xl/worksheets/sheet2.xml', text: xlsxSheetXml(rows2, [16, 14, 16, 14, 16, 18]) }
            ];

            var mime = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';
            triggerFileDownload(buildZipBlob(files, mime), 'Zelo_' + ym + '.xlsx', mime, true);
        }

        // =====================================================================
        // DELEGACAO CENTRAL DE CLIQUES E FORMULARIOS
        // =====================================================================
        function setupDelegatedEvents() {
            document.body.addEventListener('click', function (ev) {
                var target = ev.target;
                if (!target || !target.closest) return;

                // 1. Fechar modais via botao [data-close-modal]
                var closeModalBtn = target.closest('[data-close-modal]');
                if (closeModalBtn) {
                    closeModal(closeModalBtn.getAttribute('data-close-modal'));
                    return;
                }

                // 2. Fechar modal ao tocar no fundo escuro
                if (target.classList && target.classList.contains('modal-backdrop')) {
                    target.classList.remove('is-open');
                    target.style.display = 'none';
                    return;
                }

                // 2b. Grafico de pizza: mostra nome e porcentagem da fatia tocada
                var donutSvg = target.closest('svg.donut');
                if (donutSvg) {
                    handleDonutClick(donutSvg, target.closest('.donut-slice'));
                    return;
                }

                // 3. Troca de abas [data-tab]
                var tabBtn = target.closest('[data-tab]');
                if (tabBtn) {
                    closeAllOverlays();
                    switchTab(tabBtn.getAttribute('data-tab'));
                    saveState();
                    return;
                }

                // 4. Navegacao de mes (< ou >) [data-month-nav]
                var monthNavBtn = target.closest('[data-month-nav]');
                if (monthNavBtn) {
                    var delta = parseInt(monthNavBtn.getAttribute('data-month-nav'), 10) || 0;
                    appState.currentMonth = addMonths(appState.currentMonth, delta);
                    saveState();
                    renderAll();
                    return;
                }

                // 5. Escolha direta no grid de meses [data-pick-ym]
                var pickYmBtn = target.closest('[data-pick-ym]');
                if (pickYmBtn) {
                    appState.currentMonth = pickYmBtn.getAttribute('data-pick-ym');
                    closeModal('monthPickerModal');
                    saveState();
                    renderAll();
                    return;
                }

                // 6. Filtro de periodo do historico [data-range]
                var rangeBtn = target.closest('[data-range]');
                if (rangeBtn) {
                    appState.historyRange = rangeBtn.getAttribute('data-range') || '6M';
                    saveState();
                    renderWealthTab();
                    return;
                }

                // 7. Acoes nomeadas [data-action]
                var actionBtn = target.closest('[data-action]');
                if (actionBtn) {
                    var act = actionBtn.getAttribute('data-action');
                    var itemId = actionBtn.getAttribute('data-id');

                    if (act === 'toggle-theme') {
                        if (window.ZeloTheme) window.ZeloTheme.cycle();
                        closeAllOverlays();
                        return;
                    }

                    if (act === 'toggle-privacy') {
                        uiFlags.privacyMode = !uiFlags.privacyMode;
                        SafeStorage.setItem(PRIVACY_PREF_KEY, uiFlags.privacyMode ? '1' : '0');
                        syncPrivacyButtonUI();
                        renderAll();
                        return;
                    }

                    if (act === 'refresh-ui') {
                        closeAllOverlays();
                        if (document.documentElement) document.documentElement.scrollTop = 0;
                        if (document.body) document.body.scrollTop = 0;
                        switchTab(appState.activeTab);
                        renderAll();
                        return;
                    }

                    if (act === 'toggle-menu') {
                        ev.stopPropagation();
                        var dropMenu = document.getElementById('headerDropdownMenu');
                        if (!dropMenu) return;
                        var willOpen = !dropMenu.classList.contains('is-open');
                        closeAllOverlays();
                        if (willOpen) {
                            dropMenu.style.display = 'block';
                            dropMenu.classList.add('is-open');
                            actionBtn.setAttribute('aria-expanded', 'true');
                        }
                        return;
                    }

                    if (act === 'open-settings') {
                        applyStaticTranslations();
                        openModal('settingsModal');
                        return;
                    }

                    if (act === 'export-excel') {
                        closeAllOverlays();
                        exportMonthExcelXLSX();
                        return;
                    }

                    if (act === 'export-json-backup') {
                        closeAllOverlays();
                        exportBackupJSON();
                        return;
                    }

                    if (act === 'open-clear-all') {
                        openModal('clearAllModal');
                        return;
                    }

                    if (act === 'open-month-picker') {
                        uiFlags.pickerYear = parseInt(appState.currentMonth.split('-')[0], 10);
                        renderMonthPickerGrid();
                        openModal('monthPickerModal');
                        return;
                    }

                    if (act === 'picker-prev-year') {
                        uiFlags.pickerYear -= 1;
                        renderMonthPickerGrid();
                        return;
                    }

                    if (act === 'picker-next-year') {
                        uiFlags.pickerYear += 1;
                        renderMonthPickerGrid();
                        return;
                    }

                    if (act === 'jump-current-month') {
                        appState.currentMonth = getTodayYYYYMM();
                        closeModal('monthPickerModal');
                        saveState();
                        renderAll();
                        return;
                    }

                    if (act === 'toggle-quick-recurring') {
                        uiFlags.quickRecurring = !uiFlags.quickRecurring;
                        actionBtn.classList.toggle('is-on', uiFlags.quickRecurring);
                        actionBtn.setAttribute('aria-pressed', String(uiFlags.quickRecurring));
                        var qdw = document.getElementById('quickDueDayWrap');
                        if (qdw) qdw.style.display = uiFlags.quickRecurring ? 'block' : 'none';
                        if (!uiFlags.quickRecurring) document.getElementById('quickDueDayInput').value = '';
                        return;
                    }

                    if (act === 'toggle-income-recurring') {
                        uiFlags.incomeRecurring = !uiFlags.incomeRecurring;
                        actionBtn.classList.toggle('is-on-emerald', uiFlags.incomeRecurring);
                        actionBtn.setAttribute('aria-pressed', String(uiFlags.incomeRecurring));
                        var idw = document.getElementById('incomeDueDayWrap');
                        if (idw) idw.style.display = uiFlags.incomeRecurring ? 'block' : 'none';
                        if (!uiFlags.incomeRecurring) document.getElementById('incomeDueDayInput').value = '';
                        return;
                    }

                    if (act === 'toggle-future-dueday') {
                        appState.dueDayFuture = !appState.dueDayFuture;
                        saveState();
                        syncFutureDueToggle();
                        renderAll();
                        return;
                    }

                    if (act === 'open-share') {
                        openModal('shareModal');
                        return;
                    }

                    if (act === 'open-help') {
                        renderHelpFaq();
                        openModal('helpModal');
                        return;
                    }

                    if (act === 'toggle-counted' && itemId) {
                        function applyCountedToggle(id) {
                            for (var tc = 0; tc < appState.transactions.length; tc++) {
                                var ttx = appState.transactions[tc];
                                if (ttx.id === id) {
                                    var cur = isTxCounted(ttx, appState.currentMonth);
                                    if (!ttx.overrides) ttx.overrides = {};
                                    ttx.overrides[appState.currentMonth] = !cur;
                                    break;
                                }
                            }
                            saveState();
                            renderAll();
                        }
                        var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
                        if (!reduceMotion && actionBtn.classList.contains('count-toggle')) {
                            if (actionBtn.getAttribute('data-moving')) return;
                            // Primeiro a chave desliza (cerca de 0,2 s); depois o estado é gravado e a tela atualizada
                            var goOn = actionBtn.classList.contains('is-off');
                            actionBtn.setAttribute('data-moving', '1');
                            actionBtn.classList.remove(goOn ? 'is-off' : 'is-on');
                            actionBtn.classList.add(goOn ? 'is-on' : 'is-off', goOn ? 'to-on' : 'to-off');
                            actionBtn.setAttribute('aria-checked', goOn ? 'true' : 'false');
                            var lab = actionBtn.firstElementChild;
                            if (lab) lab.textContent = t(goOn ? 'badgeCounted' : 'badgePending');
                            setTimeout(function () { applyCountedToggle(itemId); }, 230);
                            return;
                        }
                        applyCountedToggle(itemId);
                        return;
                    }

                    if (act === 'lock-key') {
                        lockPress(actionBtn.getAttribute('data-key'));
                        return;
                    }

                    if (act === 'lock-back') {
                        lockBack();
                        return;
                    }

                    if (act === 'lock-bio') {
                        tryBioUnlock(false);
                        return;
                    }

                    if (act === 'lock-setup') {
                        openPinModal('set');
                        return;
                    }

                    if (act === 'lock-change') {
                        openPinModal('change');
                        return;
                    }

                    if (act === 'lock-remove') {
                        openPinModal('remove');
                        return;
                    }

                    if (act === 'lock-now') {
                        showLockScreen();
                        return;
                    }

                    if (act === 'lock-bio-toggle') {
                        if (!lockCfg) return;
                        if (lockCfg.bio) {
                            lockCfg.bio = null;
                            saveLockCfg();
                            renderLockSettings();
                        } else {
                            enableBio();
                        }
                        return;
                    }

                    if (act === 'close-menu') {
                        closeAllOverlays();
                        return;
                    }

                    if (act === 'dup-exp' && itemId) {
                        var srcTx = null;
                        for (var dx = 0; dx < appState.transactions.length; dx++) {
                            if (appState.transactions[dx].id === itemId) { srcTx = appState.transactions[dx]; break; }
                        }
                        if (srcTx) {
                            var dupCard = (srcTx.payment === 'credit' && srcTx.cardId) ? cardById(srcTx.cardId) : null;
                            var dupDate = defaultEntryDate(), dupPlace = placeEntry(dupDate, dupCard ? 'credit' : 'cash', dupCard);
                            appState.transactions.unshift({
                                id: uid('tx'),
                                type: srcTx.type,
                                description: srcTx.description,
                                amount: srcTx.amount,
                                category: srcTx.category,
                                month: dupPlace,
                                date: dupDate,
                                payment: dupCard ? 'credit' : 'cash',
                                cardId: dupCard ? dupCard.id : null,
                                cardName: dupCard ? dupCard.name : '',
                                recurring: false,
                                installmentGroupId: null,
                                installmentIndex: null,
                                totalInstallments: null,
                                excludedMonths: []
                            });
                            saveState();
                            renderAll();
                            showToast(t('toastExpenseDuplicated'));
                        }
                        return;
                    }

                    if (act === 'open-import-json') {
                        closeAllOverlays();
                        var bkInput = document.getElementById('importBackupInput');
                        if (bkInput) bkInput.click();
                        return;
                    }

                    if (act === 'import-restore') {
                        applyBackup();
                        return;
                    }

                    if (act === 'open-diagnosis') {
                        openDiagnosisModal();
                        return;
                    }

                    if (act === 'copy-diagnosis') {
                        copyDiagnosis();
                        return;
                    }

                    if (act === 'goal-add' && itemId) {
                        var addGoal = null;
                        for (var ag = 0; ag < appState.goals.length; ag++) {
                            if (appState.goals[ag].id === itemId) { addGoal = appState.goals[ag]; break; }
                        }
                        if (addGoal) {
                            document.getElementById('goalAddIdInput').value = addGoal.id;
                            document.getElementById('goalAddName').textContent = addGoal.name;
                            document.getElementById('goalAddAmountInput').value = '';
                            openModal('goalAddModal');
                            setTimeout(function () { document.getElementById('goalAddAmountInput').focus(); }, 50);
                        }
                        return;
                    }

                    if (act === 'goal-history-toggle' && itemId) {
                        uiFlags.goalHistoryOpen[itemId] = !uiFlags.goalHistoryOpen[itemId];
                        renderGoalsUI();
                        return;
                    }

                    if (act === 'goal-contrib-del' && itemId) {
                        var cid = actionBtn.getAttribute('data-cid');
                        for (var gc = 0; gc < appState.goals.length; gc++) {
                            var gg = appState.goals[gc];
                            if (gg.id !== itemId) continue;
                            var keep = [];
                            (gg.contributions || []).forEach(function (c) {
                                if (c.id === cid) gg.reserved = Number(Math.max(0, gg.reserved - c.amount).toFixed(2));
                                else keep.push(c);
                            });
                            gg.contributions = keep;
                            break;
                        }
                        saveState();
                        renderAll();
                        return;
                    }

                    if (act === 'open-goal-new') {
                        openGoalModal(null);
                        return;
                    }

                    if (act === 'edit-goal' && itemId) {
                        openGoalModal(itemId);
                        return;
                    }

                    if (act === 'goal-main' && itemId) {
                        for (var gm = 0; gm < appState.goals.length; gm++) {
                            var gt = appState.goals[gm];
                            gt.main = gt.id === itemId ? !gt.main : false;
                        }
                        saveState();
                        renderAll();
                        return;
                    }

                    if (act === 'delete-goal') {
                        var delGoalId = document.getElementById('goalIdInput').value;
                        appState.goals = appState.goals.filter(function (x) { return x.id !== delGoalId; });
                        closeModal('goalModal');
                        saveState();
                        renderAll();
                        return;
                    }

                    if (act === 'open-report') {
                        openReportModal();
                        return;
                    }

                    if (act === 'copy-report') {
                        copyReportToClipboard();
                        return;
                    }

                    if (act === 'alloc-mode') {
                        uiFlags.allocMode = actionBtn.getAttribute('data-mode') === 'income' ? 'income' : 'quotas';
                        renderAllocationCard();
                        return;
                    }

                    if (act === 'toggle-recent') {
                        uiFlags.recentExpanded = !uiFlags.recentExpanded;
                        renderOverviewTab(getMonthSummary(appState.currentMonth));
                        return;
                    }

                    if (act === 'toggle-initial-sign') {
                        var inpSign = document.getElementById('initialBalanceInput');
                        var vSign = parseBRNumber(inpSign ? inpSign.value : '0');
                        if (isNaN(vSign)) vSign = 0;
                        vSign = -vSign;
                        if (inpSign) inpSign.value = vSign.toFixed(2).replace('.', decSep());
                        return;
                    }

                    if (act === 'save-initial-balance') {
                        var inpBal = document.getElementById('initialBalanceInput');
                        var vBal = parseBRNumber(inpBal ? inpBal.value : '');
                        if (isNaN(vBal)) {
                            showToast(t('toastInitBalInvalid'));
                            return;
                        }
                        var prevInit = safeNum(appState.initialBalance, 0);
                        appState.initialBalance = Number(vBal.toFixed(2));
                        if (appState.initialBalance === 0) {
                            appState.initialBalanceMonth = null;
                        } else if (!isValidYYYYMM(appState.initialBalanceMonth) || prevInit === 0) {
                            appState.initialBalanceMonth = appState.currentMonth;
                        }
                        saveState();
                        renderAll();
                        return;
                    }

                    if (act === 'toggle-inv-counted' && itemId) {
                        appState.investments.forEach(function (inv) {
                            if (inv.id !== itemId) return;
                            inv.overrides = inv.overrides || {};
                            inv.overrides[appState.currentMonth] = !isDividendCounted(inv, appState.currentMonth);
                        });
                        saveState();
                        renderAll();
                        return;
                    }

                    if (act === 'edit-inv' && itemId) {
                        openEditEntity('investment', itemId);
                        return;
                    }

                    if (act === 'del-inv' && itemId) {
                        appState.investments = appState.investments.filter(function (x) { return x.id !== itemId; });
                        saveState();
                        renderAll();
                        showToast(t('toastAssetRemoved'));
                        return;
                    }

                    if (act === 'edit-tx' && itemId) {
                        openEditEntity('transaction', itemId);
                        return;
                    }

                    if (act === 'del-exp' && itemId) {
                        removeTransactionById(itemId);
                        saveState();
                        renderAll();
                        
                        return;
                    }

                    if (act === 'del-inc' && itemId) {
                        removeTransactionById(itemId);
                        saveState();
                        renderAll();
                        
                        return;
                    }

                    if (act === 'delete-inside-modal') {
                        var kindModal = document.getElementById('editEntityKind').value;
                        var idModal = document.getElementById('editEntityId').value;
                        if (kindModal === 'investment') {
                            appState.investments = appState.investments.filter(function (x) { return x.id !== idModal; });
                        } else {
                            removeTransactionById(idModal);
                        }
                        closeModal('editEntityModal');
                        saveState();
                        renderAll();
                        showToast(t('toastRecordDeleted'));
                        return;
                    }

                    if (act === 'copy-embed-export') {
                        var area = document.getElementById('embedExportTextarea');
                        if (!area) return;
                        area.focus();
                        area.select();
                        var copied = false;
                        try {
                            copied = document.execCommand('copy');
                        } catch (e) {
                            copied = false;
                        }
                        showToast(copied ? t('toastCopied') : t('toastCopyManual'));
                        return;
                    }

                    if (act === 'confirm-clear-all') {
                        appState.initialBalance = 0;
                        appState.initialBalanceMonth = null;
                        appState.goals = [];
                        appState.cards = [];
                        appState.categoryRules = {};
                        appState.transactions = [];
                        appState.investments = [];
                        appState.currentMonth = getTodayYYYYMM();
                        saveState();
                        closeModal('clearAllModal');
                        renderAll();
                        return;
                    }
                }

                // Fechar dropdown ao tocar fora dele
                var menuOpen = document.getElementById('headerDropdownMenu');
                if (menuOpen && menuOpen.classList.contains('is-open')) {
                    if (!menuOpen.contains(target) && !target.closest('#btnMoreMenu')) {
                        menuOpen.classList.remove('is-open');
                        menuOpen.style.display = 'none';
                    }
                }
            });

            // Arrastar a tela para trocar de aba (toda a tela responde ao gesto)
            var touchStartX = 0;
            var touchStartY = 0;
            var touchStartTime = 0;
            var suppressClickUntil = 0;

            function swipeBlocked(target) {
                if (!lockUnlocked) return true;
                if (target && target.closest && target.closest('input, textarea, select, .range-pills')) return true;
                if (document.querySelector('.modal-backdrop.is-open')) return true;
                var menu = document.getElementById('headerDropdownMenu');
                return Boolean(menu && menu.classList.contains('is-open'));
            }

            function goToTabBySwipe(newIdx, fromRight) {
                switchTab(TAB_ORDER[newIdx]);
                saveState();
                var panel = document.getElementById('panel-' + TAB_ORDER[newIdx]);
                if (panel) {
                    panel.classList.remove('slide-from-right', 'slide-from-left');
                    void panel.offsetWidth;
                    panel.classList.add(fromRight ? 'slide-from-right' : 'slide-from-left');
                }
                if (document.documentElement) document.documentElement.scrollTop = 0;
                if (document.body) document.body.scrollTop = 0;
            }

            document.addEventListener('touchstart', function (ev) {
                if (!ev.touches || ev.touches.length !== 1 || swipeBlocked(ev.target)) {
                    touchStartTime = 0;
                    return;
                }
                touchStartX = ev.touches[0].clientX;
                touchStartY = ev.touches[0].clientY;
                touchStartTime = Date.now();
            }, { passive: true });

            document.addEventListener('touchend', function (ev) {
                if (!touchStartTime || !ev.changedTouches || !ev.changedTouches.length) return;
                var dx = ev.changedTouches[0].clientX - touchStartX;
                var dy = ev.changedTouches[0].clientY - touchStartY;
                var dt = Date.now() - touchStartTime;
                touchStartTime = 0;

                if (dt > 800 || Math.abs(dx) < 50 || Math.abs(dx) < Math.abs(dy) * 1.3) return;
                var idx = TAB_ORDER.indexOf(appState.activeTab);
                if (dx < 0 && idx < TAB_ORDER.length - 1) {
                    suppressClickUntil = Date.now() + 350;
                    goToTabBySwipe(idx + 1, true);
                } else if (dx > 0 && idx > 0) {
                    suppressClickUntil = Date.now() + 350;
                    goToTabBySwipe(idx - 1, false);
                }
            }, { passive: true });

            document.addEventListener('touchcancel', function () { touchStartTime = 0; }, { passive: true });

            document.addEventListener('click', function (ev) {
                if (Date.now() < suppressClickUntil) {
                    ev.preventDefault();
                    ev.stopPropagation();
                }
            }, true);

            // Configuracoes: Idioma e Simbolo Monetario
            var langSel = document.getElementById('settingsLanguageSelect');
            if (langSel) {
                langSel.addEventListener('change', function () {
                    if (SUPPORTED_LANGS.indexOf(this.value) > -1) {
                        uiFlags.language = this.value;
                        saveUiPreferences();
                        saveState();
                        applyStaticTranslations();
                        renderAll();
                    }
                });
            }

            var curSel = document.getElementById('settingsCurrencySelect');
            if (curSel) {
                curSel.addEventListener('change', function () {
                    if (SUPPORTED_CURRENCIES.indexOf(this.value) > -1) {
                        uiFlags.currencySymbol = this.value;
                        saveUiPreferences();
                        saveState();
                        applyStaticTranslations();
                        renderAll();
                    }
                });
            }

            // Carteira Inicial de Cotas (Lote)
            var initPortForm = document.getElementById('initialPortfolioForm');
            if (initPortForm) {
                initPortForm.addEventListener('submit', function (ev) {
                    ev.preventDefault();
                    var raw = document.getElementById('initialPortfolioInput').value.trim();
                    if (!raw) return;

                    var parts = raw.split(';');
                    var addedCount = 0;
                    for (var i = 0; i < parts.length; i++) {
                        var seg = parts[i].trim();
                        if (!seg) continue;
                        var tokens = seg.split(/\s+/);
                        if (tokens.length >= 2) {
                            var ticker = tokens[0].toUpperCase();
                            var qty = parseBRNumber(tokens[1]);
                            var divVal = tokens[2] ? parseBRNumber(tokens[2]) : 0;
                            if (!isNaN(qty) && qty > 0) {
                                upsertInvestmentQuota(ticker, qty, 0, isNaN(divVal) ? 0 : divVal);
                                addedCount++;
                            }
                        }
                    }

                    if (addedCount === 0) {
                        showToast('MXRF11 100 0,10');
                        return;
                    }

                    document.getElementById('initialPortfolioInput').value = '';
                    saveState();
                    renderAll();
                });
            }

            // Cadastro individual de investimento
            function findInvByTicker(raw) {
                var name = window.zeloTicker(sanitizePlainText(raw || '', 24), appState.investments);
                if (!name) return null;
                for (var i = 0; i < appState.investments.length; i++) {
                    if (appState.investments[i].name === name) return appState.investments[i];
                }
                return null;
            }
            // O dividendo por cota só é pedido para ativos novos; se o ativo já existe, o campo some
            function syncInvDividendField() {
                var existing = findInvByTicker(document.getElementById('invTickerInput').value);
                var inp = document.getElementById('invDividendInput');
                var box = inp.parentNode;
                box.style.display = existing ? 'none' : '';
                inp.required = !existing;
            }
            document.getElementById('invTickerInput').addEventListener('input', syncInvDividendField);
            document.addEventListener('zelo:rendered', syncInvDividendField);

            document.getElementById('investmentForm').addEventListener('submit', function () {
                // fecha o cadastro depois que o ativo é salvo
                setTimeout(function () {
                    if (!document.getElementById('invTickerInput').value) { invFormOpen = false; renderInvestExtras(); }
                }, 0);
            });
            document.getElementById('investmentForm').addEventListener('submit', function (ev) {
                ev.preventDefault();
                var ticker = document.getElementById('invTickerInput').value.trim().toUpperCase();
                if (!ticker) { showToast(t('toastInitBalInvalid')); return; }
                if (findInvByTicker(ticker)) { showToast(t('toastInvExists')); return; }
                var divVal = parseBRNumber(document.getElementById('invDividendInput').value);
                if (isNaN(divVal) || divVal < 0) { showToast(t('toastInitBalInvalid')); return; }

                upsertInvestmentQuota(ticker, 0, 0, divVal);
                var created = findInvByTicker(ticker), day = document.getElementById('invPayDayInput');
                if (created) created.payDay = parsePayDay(day.value);
                day.value = '';
                document.getElementById('invTickerInput').value = '';
                document.getElementById('invDividendInput').value = '';
                syncInvDividendField();
                saveState();
                renderAll();
            });

            // Lancamento rapido de despesas
            var qInput = document.getElementById('quickMessageInput');
            var qPreview = document.getElementById('liveParsePreview');
            function refreshQuickPreview() {
                var text = qInput.value || '';
                var forced = document.getElementById('quickCategorySelect').value || 'AUTO';
                var defInst = document.getElementById('quickInstallmentsInput').value || '1';
                var items = parseMultiMessage(text, forced, defInst);
                if (!items.length) {
                    qPreview.style.display = 'none';
                    return;
                }
                var lines = [];
                for (var i = 0; i < items.length; i++) {
                    var it = items[i];
                    if (it.kind === 'investment_buy') {
                        lines.push(it.ticker + ' (+' + formatQty(it.quantity) + ') \u2192 ' + formatBRL(it.amount));
                    } else {
                        var instStr = it.installments > 1 ? ' (' + it.installments + 'x ' + formatBRL(it.amount / it.installments) + ')' : '';
                        lines.push(it.description + ' [' + translateCategory(it.category) + '] \u2192 ' + formatBRL(it.amount) + instStr);
                    }
                }
                qPreview.innerHTML = lines.map(escapeHtml).join('<br>');
                qPreview.style.display = 'block';
            }

            qInput.addEventListener('input', refreshQuickPreview);

            function submitQuickForm() {
                if (!qInput.value.trim()) return;
                var f = document.getElementById('quickMessageForm');
                if (f.requestSubmit) f.requestSubmit();
                else f.dispatchEvent(new Event('submit', { cancelable: true }));
            }
            qInput.addEventListener('keydown', function (ev) {
                if (ev.key === 'Enter' && !ev.shiftKey && !ev.isComposing) {
                    ev.preventDefault();
                    submitQuickForm();
                }
            });
            qInput.addEventListener('beforeinput', function (ev) {
                if (ev.inputType === 'insertLineBreak') {
                    ev.preventDefault();
                    submitQuickForm();
                }
            });
            document.getElementById('quickCategorySelect').addEventListener('change', refreshQuickPreview);
            document.getElementById('quickInstallmentsInput').addEventListener('input', refreshQuickPreview);

            document.getElementById('quickMessageForm').addEventListener('submit', function (ev) {
                ev.preventDefault();
                var text = qInput.value.trim();
                var forced = document.getElementById('quickCategorySelect').value;
                var defInst = document.getElementById('quickInstallmentsInput').value;
                var parsedItems = parseMultiMessage(text, forced, defInst);

                if (!parsedItems.length) {
                    showToast(t('toastInitBalInvalid'));
                    return;
                }

                var place = resolvePlacement('quick');
                if (!place) return;

                if (forced && forced !== 'AUTO') {
                    parsedItems.forEach(function (pi) { if (pi.kind === 'expense') learnCategory(pi.description, forced); });
                }

                for (var i = 0; i < parsedItems.length; i++) {
                    var item = parsedItems[i];
                    if (item.kind === 'investment_buy') {
                        upsertInvestmentQuota(item.ticker, 0, item.quantity, null);
                        appState.transactions.unshift({
                            id: uid('tx'),
                            type: 'expense',
                            description: item.description,
                            amount: item.amount,
                            category: 'Investimentos',
                            month: place.month,
                            date: place.date, payment: place.payment, cardId: place.cardId, cardName: place.cardName,
                            recurring: false,
                            installmentGroupId: null,
                            installmentIndex: null,
                            totalInstallments: null,
                            excludedMonths: []
                        });
                    } else if (item.installments > 1) {
                        var grpId = uid('grp');
                        var perMonth = Number((item.amount / item.installments).toFixed(2));
                        for (var p = 0; p < item.installments; p++) {
                            appState.transactions.unshift({
                                id: uid('tx'),
                                type: 'expense',
                                description: item.description,
                                amount: perMonth,
                                category: item.category,
                                month: addMonths(place.month, p),
                                date: place.date, payment: place.payment, cardId: place.cardId, cardName: place.cardName,
                                recurring: false,
                                installmentGroupId: grpId,
                                installmentIndex: p + 1,
                                totalInstallments: item.installments,
                                excludedMonths: []
                            });
                        }
                    } else {
                        appState.transactions.unshift({
                            id: uid('tx'),
                            type: 'expense',
                            description: item.description,
                            amount: item.amount,
                            category: item.category,
                            month: place.month,
                            date: place.date, payment: place.payment, cardId: place.cardId, cardName: place.cardName,
                            recurring: uiFlags.quickRecurring,
                            dueDay: uiFlags.quickRecurring ? readDueDay('quickDueDayInput') : null,
                            installmentGroupId: null,
                            installmentIndex: null,
                            totalInstallments: null,
                            excludedMonths: []
                        });
                    }
                }

                qInput.value = '';
                qPreview.style.display = 'none';
                document.getElementById('quickInstallmentsInput').value = '1';
                uiFlags.quickRecurring = false;
                var qRecToggle = document.getElementById('quickRecurringToggle');
                if (qRecToggle) qRecToggle.classList.remove('is-on');
                document.getElementById('quickDueDayWrap').style.display = 'none';
                document.getElementById('quickDueDayInput').value = '';
                saveState();
                renderAll();
                resetEntryDate('quick');
                if (place.payment === 'credit') showToast(t('toastPostedCredit', { m: formatMonthMMYYYY(place.month), c: place.cardName }));
                else if (place.month !== appState.currentMonth) showToast(t('toastPostedOther', { m: formatMonthMMYYYY(place.month) }));
            });

            // Filtros da aba Despesas
            document.getElementById('expenseSearchInput').addEventListener('input', function () {
                renderExpensesTab(getMonthSummary(appState.currentMonth));
            });
            document.getElementById('expenseCategoryFilter').addEventListener('change', function () {
                renderExpensesTab(getMonthSummary(appState.currentMonth));
            });

            // Formulario de Receitas
            document.getElementById('incomeForm').addEventListener('submit', function (ev) {
                ev.preventDefault();
                var desc = sanitizePlainText(document.getElementById('incomeDescInput').value, 120);
                var amount = parseBRNumber(document.getElementById('incomeAmountInput').value);
                var cat = document.getElementById('incomeCategorySelect').value;
                if (!cat || cat === 'auto') cat = detectIncomeCategory(desc);

                if (!desc || isNaN(amount) || amount <= 0) {
                    showToast(t('toastInitBalInvalid'));
                    return;
                }
                var incDate = document.getElementById('incomeDateInput').value;
                if (!isISODateStr(incDate)) { showToast(t('toastBadDate')); return; }

                appState.transactions.unshift({
                    id: uid('tx'),
                    type: 'income',
                    description: desc,
                    amount: Number(amount.toFixed(2)),
                    category: cat,
                    month: incDate.slice(0, 7),
                    date: incDate,
                    recurring: uiFlags.incomeRecurring,
                    dueDay: uiFlags.incomeRecurring ? readDueDay('incomeDueDayInput') : null,
                    installmentGroupId: null,
                    installmentIndex: null,
                    totalInstallments: null,
                    excludedMonths: []
                });

                document.getElementById('incomeDescInput').value = '';
                document.getElementById('incomeAmountInput').value = '';
                uiFlags.incomeRecurring = false;
                var iRecToggle = document.getElementById('incomeRecurringToggle');
                if (iRecToggle) iRecToggle.classList.remove('is-on-emerald');
                document.getElementById('incomeDueDayWrap').style.display = 'none';
                document.getElementById('incomeDueDayInput').value = '';
                saveState();
                renderAll();
                resetEntryDate('income');
                if (incDate.slice(0, 7) !== appState.currentMonth) showToast(t('toastPostedOther', { m: formatMonthMMYYYY(incDate.slice(0, 7)) }));
            });

            // Restaurar backup (.json)
            document.getElementById('importBackupInput').addEventListener('change', function (ev) {
                var file = ev.target.files && ev.target.files[0];
                if (!file) return;
                var reader = new FileReader();
                reader.onload = function (loadEv) {
                    try {
                        var parsed = JSON.parse(String(loadEv.target.result || '{}'));
                        var data = (parsed && parsed.data && typeof parsed.data === 'object' && !Array.isArray(parsed.data)) ? parsed.data : parsed;
                        var ok = data && typeof data === 'object' && !Array.isArray(data) && (
                            Array.isArray(data.transactions) || Array.isArray(data.investments) ||
                            typeof data.initialBalance === 'number' || isValidYYYYMM(data.currentMonth));
                        if (!ok) {
                            showToast(t('toastInvalidBackupStruct'));
                            return;
                        }
                        openBackupModal(data);
                    } catch (err) {
                        showToast(t('toastInvalidJson'));
                    }
                };
                reader.readAsText(file, 'UTF-8');
                ev.target.value = '';
            });

            // Dia de ativacao na edicao
            document.getElementById('editRecurringCheck').addEventListener('change', function () {
                document.getElementById('editDueDayWrap').style.display = this.checked ? 'block' : 'none';
            });

            // Formulario de PIN
            ['pinCurrentInput', 'pinNewInput', 'pinConfirmInput'].forEach(function (id) {
                document.getElementById(id).addEventListener('input', function () {
                    this.value = this.value.replace(/\D/g, '').slice(0, 6);
                });
            });

            document.getElementById('pinForm').addEventListener('submit', function (ev) {
                ev.preventDefault();
                var errEl = document.getElementById('pinError');
                var cur = document.getElementById('pinCurrentInput').value;
                var nw = document.getElementById('pinNewInput').value;
                var cf = document.getElementById('pinConfirmInput').value;
                errEl.textContent = '';

                function proceed() {
                    if (pinMode === 'remove') {
                        lockCfg = null;
                        saveLockCfg();
                        clearFail();
                        closeModal('pinModal');
                        renderLockSettings();
                        return;
                    }
                    if (!/^\d{4,6}$/.test(nw)) { errEl.textContent = t('pinInvalid'); return; }
                    if (nw !== cf) { errEl.textContent = t('pinMismatch'); return; }
                    var salt = randomHex(16);
                    var algo = canPbkdf2() ? 'pbkdf2' : 'weak';
                    hashPin(nw, salt, algo, function (h) {
                        if (!h) { errEl.textContent = t('pinInvalid'); return; }
                        var keepBio = (pinMode === 'change' && lockCfg) ? lockCfg.bio : null;
                        var wasSet = pinMode === 'set';
                        lockCfg = { algo: algo, salt: salt, hash: h, len: nw.length, bio: keepBio || null };
                        saveLockCfg();
                        clearFail();
                        closeModal('pinModal');
                        renderLockSettings();
                    });
                }

                if (pinMode === 'set') {
                    proceed();
                } else {
                    if (!lockCfg) { proceed(); return; }
                    hashPin(cur, lockCfg.salt, lockCfg.algo, function (h) {
                        if (h && h === lockCfg.hash) proceed();
                        else errEl.textContent = t('pinCurrentWrong');
                    });
                }
            });

            // Adicionar valor a uma meta
            document.getElementById('goalAddForm').addEventListener('submit', function (ev) {
                ev.preventDefault();
                var gid = document.getElementById('goalAddIdInput').value;
                var amount = parseBRNumber(document.getElementById('goalAddAmountInput').value);
                if (isNaN(amount) || amount <= 0) {
                    showToast(t('goalAddInvalid'));
                    return;
                }
                for (var i = 0; i < appState.goals.length; i++) {
                    if (appState.goals[i].id === gid) {
                        appState.goals[i].reserved = Number((appState.goals[i].reserved + amount).toFixed(2));
                        if (!Array.isArray(appState.goals[i].contributions)) appState.goals[i].contributions = [];
                        var nowD = new Date();
                        var isoToday = nowD.getFullYear() + '-' + String(nowD.getMonth() + 1).padStart(2, '0') + '-' + String(nowD.getDate()).padStart(2, '0');
                        appState.goals[i].contributions.push({ id: uid('ct'), date: isoToday, amount: Number(amount.toFixed(2)) });
                        uiFlags.goalHistoryOpen[appState.goals[i].id] = true;
                        break;
                    }
                }
                closeModal('goalAddModal');
                saveState();
                renderAll();
            });

            // Formulario de metas
            document.getElementById('goalForm').addEventListener('submit', function (ev) {
                ev.preventDefault();
                var gid = document.getElementById('goalIdInput').value;
                var gname = sanitizePlainText(document.getElementById('goalNameInput').value, 60);
                var gtarget = parseBRNumber(document.getElementById('goalTargetInput').value);
                var gresRaw = document.getElementById('goalReservedInput').value;
                var gres = gresRaw.trim() ? parseBRNumber(gresRaw) : 0;
                if (!gname || isNaN(gtarget) || gtarget <= 0 || isNaN(gres) || gres < 0) {
                    showToast(t('goalInvalid'));
                    return;
                }
                if (gid) {
                    for (var gi = 0; gi < appState.goals.length; gi++) {
                        if (appState.goals[gi].id === gid) {
                            appState.goals[gi].name = gname;
                            appState.goals[gi].target = Number(gtarget.toFixed(2));
                            appState.goals[gi].reserved = Number(gres.toFixed(2));
                            appState.goals[gi].deadline = document.getElementById('goalDeadlineInput').value;
                            break;
                        }
                    }
                } else {
                    var hasMain = appState.goals.some(function (x) { return x.main; });
                    appState.goals.push({
                        id: uid('goal'),
                        name: gname,
                        target: Number(gtarget.toFixed(2)),
                        reserved: Number(gres.toFixed(2)),
                        main: !hasMain,
                        deadline: document.getElementById('goalDeadlineInput').value
                    });
                }
                closeModal('goalModal');
                saveState();
                renderAll();
            });

            // Edicao de registro
            document.getElementById('editEntityForm').addEventListener('submit', function (ev) {
                ev.preventDefault();
                var kind = document.getElementById('editEntityKind').value;
                var id = document.getElementById('editEntityId').value;
                var title = sanitizePlainText(document.getElementById('editTitleInput').value, 120);
                if (!title) return;

                if (kind === 'investment') {
                    for (var i = 0; i < appState.investments.length; i++) {
                        if (appState.investments[i].id === id) {
                            appState.investments[i].name = title.toUpperCase();
                            appState.investments[i].initialQuantity = safeNum(parseBRNumber(document.getElementById('editInvInitQuotas').value), 0, 0);
                            appState.investments[i].purchasedQuantity = safeNum(parseBRNumber(document.getElementById('editInvBoughtQuotas').value), 0, 0);
                            appState.investments[i].dividendPerShare = safeNum(parseBRNumber(document.getElementById('editInvDividend').value), 0, 0);
                            appState.investments[i].payDay = parsePayDay(document.getElementById('editInvPayDay').value);
                            appState.investments[i].lots = [];
                            break;
                        }
                    }
                } else {
                    var amt = parseBRNumber(document.getElementById('editAmountInput').value);
                    if (isNaN(amt) || amt <= 0) {
                        showToast(t('toastInitBalInvalid'));
                        return;
                    }
                    // data, forma de pagamento e cartão: só mexe se algo mudou (evita mover itens antigos sem querer)
                    var dEl2 = document.getElementById('editDateInput'), plcEdit = null;
                    var keyNow = dEl2.value + '|' + payUI.edit.pay + ':' + (payUI.edit.cardId || '');
                    if (keyNow !== dEl2.getAttribute('data-initial') + '|' + dEl2.getAttribute('data-initial-pay')) {
                        plcEdit = resolvePlacement('edit');
                        if (!plcEdit) return;
                    }
                    for (var k = 0; k < appState.transactions.length; k++) {
                        if (appState.transactions[k].id === id) {
                            appState.transactions[k].description = title;
                            appState.transactions[k].amount = Number(amt.toFixed(2));
                            var newCatVal = document.getElementById('editCategorySelect').value;
                            if (appState.transactions[k].type === 'expense' && newCatVal !== appState.transactions[k].category) {
                                learnCategory(title, newCatVal);
                            }
                            appState.transactions[k].category = newCatVal;
                            appState.transactions[k].recurring = document.getElementById('editRecurringCheck').checked;
                            appState.transactions[k].dueDay = appState.transactions[k].recurring ? readDueDay('editDueDayInput') : null;
                            if (plcEdit) applyPlacement(appState.transactions[k], plcEdit);
                            break;
                        }
                    }
                }

                closeModal('editEntityModal');
                saveState();
                renderAll();
            });

        }

        // =====================================================================
        // INICIALIZACAO
        // =====================================================================
        window.addEventListener('error', function (ev) {
            var banner = document.getElementById('runtimeErrorBanner');
            var txt = document.getElementById('runtimeErrorText');
            if (banner && txt) {
                if (window.console) console.error(ev.message); txt.textContent = t('errRuntimeFallback');
                banner.classList.add('is-visible');
            }
        });

        function bootstrap() {
            try {
                closeAllOverlays();
                loadUiPreferences();
                loadPrivacyPreference();
                try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist(); } catch (e) {}
                var hadLocalState = SafeStorage.getItem(STORAGE_KEY) !== null;
                loadState();
                applyStaticTranslations();
                initLock();

                var noticeEl = document.getElementById('iframeStorageNotice');
                if (noticeEl && !SafeStorage.isPersistent()) {
                    noticeEl.classList.add('is-visible');
                }

                setupDelegatedEvents();
                switchTab(appState.activeTab);
                renderAll();
                if (!hadLocalState) restoreFromIdb();
            } catch (err) {
                closeAllOverlays();
                var banner = document.getElementById('runtimeErrorBanner');
                var txt = document.getElementById('runtimeErrorText');
                if (banner && txt) {
                    if (window.console) console.error(err); txt.textContent = t('errBootFallback');
                    banner.classList.add('is-visible');
                }
            }
        }

        // Cartões de crédito, forma de pagamento e data do lançamento
        (function () {
            document.addEventListener('click', function (e) {
                var tg = e.target && e.target.closest ? e.target : null;
                if (!tg) return;
                var seg = tg.closest('.seg-btn[data-pay]'), opt = tg.closest('.card-opt'), act = tg.closest('[data-action^="card-"], [data-action="open-cards"]');
                if (seg) {
                    var ctx = seg.closest('[data-pay-ctx]').getAttribute('data-pay-ctx');
                    payUI[ctx].pay = seg.getAttribute('data-pay');
                    if (payUI[ctx].pay === 'credit' && !payUI[ctx].cardId && appState.cards.length === 1) payUI[ctx].cardId = appState.cards[0].id;
                    renderPaymentUI(ctx);
                    return;
                }
                if (opt) {
                    var cx = opt.closest('[data-pay-ctx]').getAttribute('data-pay-ctx');
                    payUI[cx].cardId = opt.getAttribute('data-card');
                    renderPaymentUI(cx);
                    return;
                }
                if (!act) return;
                var a = act.getAttribute('data-action'), id = act.getAttribute('data-id');
                if (a === 'open-cards') { cardDeleteAskId = null; resetCardForm(); renderCardsList(); openModal('cardsModal'); }
                else if (a === 'card-edit') {
                    var c = cardById(id);
                    if (!c) return;
                    cardEditId = c.id; cardDeleteAskId = null;
                    document.getElementById('cardNameInput').value = c.name;
                    document.getElementById('cardCloseInput').value = c.closeDay;
                    renderCardsList();
                    document.getElementById('cardNameInput').focus();
                } else if (a === 'card-cancel') { resetCardForm(); renderCardsList(); }
                else if (a === 'card-del') { cardDeleteAskId = id; renderCardsList(); }
                else if (a === 'card-del-no') { cardDeleteAskId = null; renderCardsList(); }
                else if (a === 'card-del-yes') {
                    appState.cards = appState.cards.filter(function (x) { return x.id !== id; });
                    if (cardEditId === id) resetCardForm();
                    cardDeleteAskId = null;
                    saveState();
                    refreshCardViews();
                    renderAll();
                    showToast(t('toastCardDeleted'));
                }
            });
            document.getElementById('cardForm').addEventListener('submit', function (ev) {
                ev.preventDefault();
                var name = sanitizePlainText(document.getElementById('cardNameInput').value, 30), day = parseInt(document.getElementById('cardCloseInput').value, 10);
                if (!name || !(day >= 1 && day <= 31)) { showToast(t('toastCardInvalid')); return; }
                var existing = cardEditId ? cardById(cardEditId) : null;
                if (existing) { existing.name = name; existing.closeDay = day; }
                else appState.cards.push({ id: uid('card'), name: name, closeDay: day });
                resetCardForm();
                saveState();
                refreshCardViews();
                renderAll();
                showToast(t('toastCardSaved'));
            });
            ['quick', 'edit', 'income'].forEach(function (ctx) {
                var el = document.getElementById(ctx + 'DateInput');
                if (!el) return;
                el.addEventListener('input', function () { el.setAttribute('data-touched', '1'); updateCardPreview(ctx); });
            });
            document.addEventListener('zelo:rendered', function () { syncDefaultDates(); renderCardsList(); renderPaymentUI('quick'); });
            syncDefaultDates();
            renderPaymentUI('quick');
        })();

        // Carteira Inicial de Cotas: seção que abre e fecha ao tocar na seta
        (function () {
            var btn = document.getElementById('initPortfolioToggle'), body = document.getElementById('initPortfolioBody');
            if (!btn || !body) return;
            btn.addEventListener('click', function () {
                var open = btn.getAttribute('aria-expanded') !== 'true';
                btn.setAttribute('aria-expanded', open ? 'true' : 'false');
                body.hidden = !open;
            });
        })();

        // Compartilhar o app: copiar o link ou abrir o compartilhamento do aparelho
        (function () {
            var LINK = 'https://bit.ly/Zelô';
            var copyBtn = document.getElementById('btnCopyLink'), shareBtn = document.getElementById('btnShareNow');
            if (!copyBtn || !shareBtn) return;
            function fallbackCopy(txt) {
                try {
                    var ta = document.createElement('textarea');
                    ta.value = txt; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.opacity = '0';
                    document.body.appendChild(ta); ta.select();
                    var ok = document.execCommand('copy');
                    document.body.removeChild(ta);
                    return ok;
                } catch (e) { return false; }
            }
            copyBtn.addEventListener('click', function () {
                function done(ok) { showToast(t(ok ? 'toastLinkCopied' : 'shareCopyFail')); }
                if (navigator.clipboard && navigator.clipboard.writeText) {
                    navigator.clipboard.writeText(LINK).then(function () { done(true); }, function () { done(fallbackCopy(LINK)); });
                } else done(fallbackCopy(LINK));
            });
            shareBtn.hidden = !navigator.share;
            shareBtn.addEventListener('click', function () {
                if (!navigator.share) return;
                navigator.share({ title: 'Zelô', text: t('shareMsg'), url: LINK }).catch(function () { /* cancelado */ });
            });
        })();

        // Interruptores (Despesa fixa, Receita recorrente, Dia de ativação): a bolinha desliza com um leve arrasto
        document.addEventListener('click', function (e) {
            var row = e.target && e.target.closest ? e.target.closest('.toggle-row') : null;
            if (!row) return;
            function isOn() { return row.classList.contains('is-on') || row.classList.contains('is-on-emerald'); }
            var before = isOn();
            setTimeout(function () {
                var after = isOn();
                if (after === before) return;
                row.classList.remove('to-on', 'to-off');
                void row.offsetWidth;
                row.classList.add(after ? 'to-on' : 'to-off');
                setTimeout(function () { row.classList.remove('to-on', 'to-off'); }, 260);
            }, 0);
        }, true);

        window.ZeloApp = {
            lang: function () { return uiFlags.language; },
            tx: function () { return appState.transactions.length; },
            state: function () { return appState; },
            uid: uid, save: saveState, render: renderAll, t: t,
            money: formatBRL, qty: formatQty, num: parseBRNumber,
            addMonths: addMonths, monthLabel: formatMonthMMYYYY,
            detect: detectCategory, learn: learnCategory, place: placeEntry, buy: upsertInvestmentQuota,
            summary: getMonthSummary, wealth: getAccumulatedWealthUntil, dividends: getMonthlyDividendsTotal,
            catLabel: translateCategory,
            categories: function () { return Object.keys(CATEGORIES); },
            entryDate: function () { return defaultEntryDate(); },
            numFormat: function () { return { dec: decSep(), thou: thouSep() }; },
            speech: function () { return langInfo().speech; },
            languages: function () { return SUPPORTED_LANGS.slice(); },
            has: function (key) { return Object.prototype.hasOwnProperty.call(I18N[uiFlags.language] || {}, key); },
            // Conferência de traduções: rode ZeloApp.i18nCheck() no console. "ok: true" = nenhum idioma com texto faltando.
            i18nCheck: function () {
                var ref = I18N[DEFAULT_LANG], rep = { idiomas: SUPPORTED_LANGS.slice(), app: {}, assistente: {}, guia: {} };
                SUPPORTED_LANGS.forEach(function (l) {
                    var d = I18N[l] || {}, miss = [];
                    Object.keys(ref).forEach(function (k) {
                        if (!Object.prototype.hasOwnProperty.call(d, k)) { miss.push(k); return; }
                        if (ref[k] && typeof ref[k] === 'object') Object.keys(ref[k]).forEach(function (sub) { if (!d[k] || !Object.prototype.hasOwnProperty.call(d[k], sub)) miss.push(k + '.' + sub); });
                    });
                    if (miss.length) rep.app[l] = miss;
                });
                if (window.ZeloAssistant && window.ZeloAssistant.check) rep.assistente = window.ZeloAssistant.check(); else rep.assistente = { geral: ['assistente n\u00e3o carregado'] };
                if (window.ZeloOnboarding && window.ZeloOnboarding.check) rep.guia = window.ZeloOnboarding.check();
                rep.ok = !Object.keys(rep.app).length && !Object.keys(rep.assistente).length && !Object.keys(rep.guia).length;
                return rep;
            }
        };

        // Efeito elástico (esticar) ao chegar no início ou no fim da rolagem das janelas, como nas páginas principais
        (function () {
            var card = null, prevY = 0, anchorY = 0, mode = 0, EASE = 'transform 380ms cubic-bezier(0.22, 1, 0.36, 1)';
            function reset(animate) {
                if (!card) return;
                card.style.transition = animate ? EASE : 'none';
                card.style.transform = '';
                card = null; mode = 0;
            }
            document.addEventListener('touchstart', function (e) {
                var c = e.target && e.target.closest ? e.target.closest('.modal-card') : null;
                if (card && card !== c) reset(false);
                // na revisão da fatura quem rola é a lista interna, então o efeito fica desligado
                if (!c || c.classList.contains('inv-sheet') || e.touches.length !== 1) { card = null; return; }
                card = c; prevY = e.touches[0].clientY; mode = 0;
                card.style.transition = 'none';
            }, { passive: true });
            document.addEventListener('touchmove', function (e) {
                if (!card) return;
                var y = e.touches[0].clientY, step = y - prevY;
                var atTop = card.scrollTop <= 0;
                var atBottom = card.scrollTop + card.clientHeight >= card.scrollHeight - 1;
                if (!mode) {
                    if (step > 0 && atTop) { mode = 1; anchorY = prevY; }
                    else if (step < 0 && atBottom) { mode = -1; anchorY = prevY; }
                }
                if (mode) {
                    var pull = (y - anchorY) * mode;
                    if (pull <= 0) {
                        card.style.transform = '';
                        mode = 0;
                    } else {
                        card.style.transformOrigin = mode > 0 ? 'top center' : 'bottom center';
                        card.style.transform = 'scaleY(' + (1 + Math.min(0.08, pull / 1800)) + ')';
                        if (e.cancelable) e.preventDefault();
                    }
                }
                prevY = y;
            }, { passive: false });
            document.addEventListener('touchend', function () { reset(true); }, { passive: true });
            document.addEventListener('touchcancel', function () { reset(true); }, { passive: true });
        })();

        // Trava a rolagem da tela de fundo enquanto houver janela, menu ou tela de bloqueio aberta
        (function () {
            var locked = false;
            function shown(el) { return !!el && el.style.display !== 'none' && getComputedStyle(el).display !== 'none'; }
            function anyOpen() {
                var m = document.querySelectorAll('.modal-backdrop');
                for (var i = 0; i < m.length; i++) {
                    if (m[i].classList.contains('is-open') && m[i].style.display !== 'none') return true;
                }
                var chat = document.getElementById('zlaPanel');
                if (chat && !chat.hidden) return true;
                var menu = document.getElementById('headerDropdownMenu');
                if ((menu && menu.classList.contains('is-open') && shown(menu)) || shown(document.getElementById('lockScreen'))) return true;
                return false;
            }
            function sync() {
                var open = anyOpen();
                if (open === locked) return;
                locked = open;
                document.documentElement.classList.toggle('is-scroll-locked', open);
            }
            new MutationObserver(sync).observe(document.body, { subtree: true, attributes: true, attributeFilter: ['class', 'style', 'hidden'] });
        })();


        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', bootstrap);
        } else {
            bootstrap();
        }
    })();


;

/* Zelô: guia de primeiro uso na Visão Geral (aparece só enquanto não há lançamentos). */
(function () {
    'use strict';
    function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
    var START = {
        'pt-BR': ['Comece por aqui', 'Registre o primeiro lan\u00e7amento e o Zel\u00f4 monta o resumo do m\u00eas para voc\u00ea.', ['Adicione uma receita, como seu sal\u00e1rio', 'Registre suas despesas do m\u00eas', 'Volte aqui para ver o saldo e as compara\u00e7\u00f5es'], 'Registrar despesa', 'Registrar receita'],
        'en': ['Start here', 'Add your first entry and Zel\u00f4 builds the monthly summary for you.', ['Add an income, like your salary', 'Record this month\u2019s expenses', 'Come back to see your balance and comparisons'], 'Add expense', 'Add income'],
        'de': ['Hier starten', 'Erfassen Sie den ersten Eintrag, dann erstellt Zel\u00f4 die Monats\u00fcbersicht.', ['Einnahme hinzuf\u00fcgen, z. B. Gehalt', 'Ausgaben des Monats erfassen', 'Hier Saldo und Vergleiche ansehen'], 'Ausgabe erfassen', 'Einnahme erfassen'],
        'es': ['Empieza aqu\u00ed', 'Registra el primer movimiento y Zel\u00f4 arma el resumen del mes.', ['A\u00f1ade un ingreso, como tu salario', 'Registra los gastos del mes', 'Vuelve aqu\u00ed para ver el saldo y las comparaciones'], 'Registrar gasto', 'Registrar ingreso']
    };
    function start() {
        var d = START[window.ZeloApp.lang()];
        if (!d) return '';
        return '<div class="zl-start"><h3>' + esc(d[0]) + '</h3><p>' + esc(d[1]) + '</p><ol>' + d[2].map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ol><div class="zl-start-actions"><button type="button" class="btn btn-primary" data-tab="income">' + esc(d[4]) + '</button><button type="button" class="btn btn-secondary" data-tab="expenses">' + esc(d[3]) + '</button></div></div>';
    }
    function render() {
        var A = window.ZeloApp, panel = document.getElementById('panel-overview');
        if (!A || !panel) return;
        var box = document.getElementById('zlStart');
        if (A.tx()) { if (box) box.remove(); return; }
        if (!box) {
            box = document.createElement('section'); box.id = 'zlStart'; box.className = 'card';
            var anchor = panel.querySelector('.hero-dark');
            if (anchor && anchor.parentNode === panel) anchor.insertAdjacentElement('afterend', box); else panel.insertBefore(box, panel.firstChild);
        }
        var html = start();
        if (!html) { box.remove(); return; }
        box.innerHTML = html;
    }
    // Conferência para ZeloApp.i18nCheck(): todo idioma precisa ter o guia completo
    window.ZeloOnboarding = {
        check: function () {
            var out = {}, ref = START['pt-BR'];
            window.ZeloApp.languages().forEach(function (l) {
                var d = START[l];
                if (!d || d.length !== ref.length || d[2].length !== ref[2].length || d.some(function (x) { return !x; })) out[l] = ['guia de primeiro uso incompleto ou ausente'];
            });
            return out;
        }
    };
    document.addEventListener('zelo:rendered', render);
})();


;

/* Zelô: foto de perfil do Zezé (recorte circular da imagem enviada, 256 px). */
window.ZEZE_AVATAR = 'data:image/webp;base64,UklGRpIsAABXRUJQVlA4WAoAAAAQAAAA/wAA/wAAQUxQSDwHAAABziCbtEn+v7xT6BYRE0B6Z429Py38/8zoTpLNW9u23aO72nZ7zLvatn19+ti2bdt3tnHY7rvZPM9OklUy/7q/yX/+k4iAIElu3AYLeIkFCPlMGFdeoLhtG2f/6en8yhVEhCK3bZtfdCS2dEUh4NdCZ5DA3MuP2P2AMy+9+9m3Pvzm12lxAmK/Kd9yuPTMA3YfsXyVuquhqxmQgEBSvYsMGXnKdc9++Esz7gqm/NBdZ0cOWSTVKoHezaRqi21y8FWv/5jx3DZaiGCMybgnxgCuBcMpSGUP3mSxVMnoeq4TAFhhz4ueS/U2Bq2LWtwlwVnrUq3PXbRn6QGohYGGFQaw8DbnvTgz8WwO2ta8nsLA2sQdLeW8bRZWD0Srgu8YwEpTbvs6+W5zTe4TjEu+A7+GrJQQfE3+rBEAqxzwqJobZdb6WIIa++gBq3iAiK+/fgBLTn5olpqbVet/SY21D01eEoDe2gMBZJtrfoiZO5ibg7HM/EO1jQAS6MqEgWWPfLuT/fna/nYpQFDT0o8bACMu/SnmKK3kUwBzdWnpAeJraLXTgzGzjTjngGXmUnSzECAc+VJrdnZ/ntuZuRoZAqKNlQ+Z+JaazYWBGm0nime0sAgY2O/VxHNRKMAxW6MetQ4uss0z6VXxFrJN4a8hwIa3p1fFXJQbepBC71r0wt/iCFxYAFyVixZ2kwmBCZ+2VC40HLOpCnoYD4D1H455sMkFh7HMbn2geGKIgRNmpc4ZhV84tifACwum+hjxcptdhd9kSvhBoVRzfL3NLg1sqh/vF0c0gjWeyFA1Ij5RQUxRrjb+5wxVKyKkGBcLMffUDFU74tQKYQFi3de4YVhLMI5fQ97dD7DPL7FlbcFy6RCYfM84LbNNU13I84ga5rkps01bXTfBk9zOWOFlrsfaQz02JVxOY9in2TN0NsJUufQBb/tp2TP0NkLgDeRwPabBEWsSYDcmd8saDuRmK7TphiVfw3yHozq4pPauaHP1ZYzDqYk/NLTqll1+in46dOx+3tZEL1s7EqFlPyoXPuAdmAhNu2AgD+eNxIU07Y7R96XDdol/ldO2w1V99hqGTDNRrHHAyJC+HsACLPt53AqtO1vp4/cQPs/9atxgzcOxrQLTv/PWLfEgax+WBa5P7nAa12MCUI/huT7FXrFtUmDG8l598QBrTYsQkwBA1urDAL8215utCUTA8ZtSM73XLsmaQMEA9FwSjFVBiZeQHjet8mvUpMQM7Co97fGFn0030dHzbCCml03HJzVapON72CMYUm80qbFx9SE96/ElfCOpUSOZsFeSpDWKJOnVgXN2UqNHmt2j46fgiaRGkfRET0hQqqDKyx64Hyz0VTOiymC+KgO/e74ovYemLRd1TYFZ5/eoSZcZ/O78oFu+J1mnq1xCuowtVNDmFtJd/iJ9Jl2lIfZSQZx39yVk4N5q0mfGhkEXPE4xfTSuY/KNe18xfSShbzrlvRVTSLZTCvh1Kq0KuMMzx3ZxxCQCXHV29gjwqGIaySDoiDdu/cFBJAzKTkhwOQ9SaZYrSAfakr8aOm+Mde2lEEcoppPQfrDvPuCITgO70LStb6mCUnftyoJrVU5patqYj8V+5ialZhiLeX529yRuMKlwXGY3B3ikSa2ZCkFmrDhb5bSmbsUsD7F/spvWZgOXdfO4qlBbsAgyYvlZKqc2tUh76E9WTC9Zk0oFt6sKvYUSkjp0LfidyulNsaDnJ3mbOGKCAd4mSQ7nqZziVOCSycuqk+JGk0gCLJeaSvBQh0BV9lRMMxmIqlysKjQXHEJVeY7uG7QUg0V/UhWaC9Wi8AWbqqDaK0iIg9lSbZbhOYerKTeB8/E6R1QbuGp1LvIz5TKchyEq6PYhwMi4Qbc5HgmcojrpbjwFuI52K4HnaE/gzfUhR3QbuJQVfqV9my1HgEkHyt0VU07uANVJeeMBZ1Jvcin1duld1Fv1DJO+ESxvUW/2Q+oHld9QbzKNehP6jf/xj/qfO/znbv+9y3/v9r+7+N/d/O+u/nd3/7+L/9/N/+/q/3f3z13w5278c1f+uTv/3GUAc7f+uWv/3L1/78K/d+Pfu/Lv3fH3Lv17t/69a//ePT93wZ+74c9d8efu8HOX/Llb/tw1fO5eALmL35+7yc9d9efu+nOX+bnb/tx1fu6+v3fB37vB713x9+7we5f8vVv83jV/756/d5Hfu8nvXfX37vJ7l/292/zedX/vPp+7wM/dwOeu4HN3+LlL+Nwtfu4aPncPn7vIz93E567ic3fxucv83G187jo+dx+fu9DP3cjnruRzd/K5S/ncrXzuWj53L5+7mM/d7Oeu1nN3+7nL9dztfO56Pnc/37uA793A967ge3fwvUv03i187xq+dw/fu0jv3cT3rtJ7d/G9y/jebXrvOr13H9+7UO/dqPeu1Ht38r1L9d6teO9avXev3rtY792M967Ge3fjvcvx3u3ZetfzvfsbVlA4IDAlAACQnQCdASoAAQABPj0ai0OiIaEVie2wIAPEoIdAXwB+AGeAQKB+AFjnOJ/F/IDuXSBfB/xP7Ve3Lcf9H/ev1p7U/FyP928/0vun+X//I9WfmD/qh01/3c9Rf7Sftf7w3+/9Z/9u/036v/4f5BP6T/oP//2GP7m+wR/MP816an7nfB3+4n7bfAR/Pf7v/9vYA9AD1I/4B1w/Wq8Wfxj7N/TfmlnMvxj+7/w/pr4T8A78m/oP+r/L/3V4yOn3oL+7v2b/eeEd/Yejnzi+4B3yfg7UBf6F/dP/V/nfdt/t/IZ+hf6H/3/674D/5X/a/+n/h/bN9l/7qezT+sX/dQMl77g+xTWJ6eJ1os938zS2vAt33IQgO8fF9UVjfiUYcrbiz/5YVxrcoWrw5oemTsLujWglSZR904RdVue8GHC+uq45BtM1RPH/S/2xGFGPtV91F4KDXDxrgaXFHDYe+wF/Fhvgum7ynjKCW5BQf36kgRL7rZnSG3nveuMY6wmg/VCmxI/dVlj3ajt3JTa3OY6BEq3L1FKas2PBHD4Wu/WEw/KzHYMH4pZX/3MLM+3x9kkbcb79I9Tsyq2WOWkVYFh7Y+BVbqJ4qsUWjsJe3oERz30Tg/boD6IUf/pbYIVhpjdF55qI2efOzR1wcoZdqku2tqInAGK/j37jGzD5fhivdd+bnNiyqm/MBbbDcqvlXhZ4XgeokabdUI7ZWjWvgdRpWk8A1CqrKMZVFjihI5z5na9OWMq4Db44QC1ipCro+79jQqNw41aHRi6KynC5Nob+qKpGUXX+R21oV7g+veWJEN8k/1F+xAj8PnagKkg5yc5FAAlN8JYDLEcudIi8ihhgt4G5+EtLiboW3CqUt3q9tzOKXnQhyga1lOW8sv6vyYXH1ycQJ1neB52rvIScps2vszb0BYci7i3juaG/1JmGtBycTHT46rpztddo5qwULHZyPAOzczye543qalaLG+QfVArdiMjvgqs9KVR90d0j1vi8zK3Zf1rflsCwLJmbtLseqEuYCpEA6umvbe2VvKtFvz8UPDHJel5rmmIomk/SuzYm2C/eBXg8sabX5SC0ZvRbchOlF+ZZb16obYFrIpLUTxtLP0qIN2Ro5Ds21E7b6WVUH0n373v3qmJoX/gWg8Ffeyykgp99NXSV4za8/sk7RFlcQ41J1dlHA9YoD42EFFf7/lZzMeiTunU7wx56GLGjoFxfb88PwQwHx81MBcYo8MbNiCjmU/992UjfHzWgEeVg30HrgJg26NCK0IfWvUkhzPk+e3oeWLsWxgAKZYuFQOjFqnKK5Rso844+EZh30v/yxgAVqMWNmRHvhFgJfr56AYiIsym5Z/niuC5/5FdddBs46VINqwnM6kLfcV++RjC/OP2JcaVf5fehN+ZjUQJeoq68QfYShzITbsdRSrSmg/RUp1rmzMmM1LUNVFP7QvkQL4vgxPragek/8Cl/CBj2y9IuIWKdf3TalnvfeiZSXPrgcWEhvPLa3Pl6Pgwjz0OVxSQBSqkNaKrtGsDszwpEa2dxYWI3QbjBfRVZ2VJzgwAs2tjWY86JcsfkOQvEcU0yjPr+Jfme8Up9VMW/8QHk0JVpk2s5qxYsz9Etj/FHAUBIX2uVZ54c/2U3RovXNLjcGOn/qLfBm8YjLlSm4wufzLXjWSYamGHQT85QEfeG6V//Y2iwPwAA/vA+gAVlTNIhyXZEni3WdfKB5t+wfRrmY4pmPrPQrjpMwDVlQPxQhWpz3yNkvPu5OYeE5Kc2xMi+e/CtCAUTxxOeIDEAMUNEAXHOtXp1CEXUdAnHZbfeQEzGifhk82qatlREMsar3AvpGNb8JybWmfo3925EXXk74uk1h6MFUjClnLa4CU2jmqyzSUPEx3Qr/XQeAcr1hToSv4CGaOq6GhSxs+2Z/DMS4PC7nuKFXntW/N3GplKLPWVu0M4b5t4+DQE3n9x9faPtt/cdaG9Y2D3nmHsiqsxTkMn/knnHIjn1LadNePXKraTI8Pwm4kunYG3Od9Y4ROYID4zCpl68R5Bx+8tfrJj/lI024FIvWRsDj3xgu6egLY+fRftWjT71gazcqJtOsP7A4M5G4buzfWfyEIEVP4O6WP70I52pVvSn+tI/oQGtDAKX/lyJCfgjyFNJ+Wu6591zW6VcFfdyWnGN+lnloi2pJuk05UUrB1TCWdgUEs1Z+tiv6Jutl8T2bphCRtVcHYK/3OpTeOLcgZvYMaoWs80dWgxRCT8lz211qWdBjQyGBu15VKvsAJcniTre2qke9m949l3th3i+9cnlT+lR6qYfO9/LSP72MdXgF4pZK04y+uEblPYAAAKzcPKFk6tf39stMidd794JF9FTke4xS/8tK5yi+pasZFEfvBQqxAGWMDGRLUp9BBrRLU/jrTjHni8/9XPWNZ8JytnQxzKcVRaK1yCM8KeqCA9k8+Hqxc/iYBpkpv+ZQe/9/Va+AbW1AUI1rDBxuXxVIzdUzKjPGjbmYPX1GjUREqZREwdbIB+h1Wc9+7BPxLud1Xixi8syvnrE6ObBPxsT1VJyeylzVLqV4O5M7pOfqp2hOdzpO6XMeFeG1qzRplmr2cLZs3LLJ6Lg3ZuRamf7y2kl3DpWcFF68wOKKZAnJsVWga803xSLI434cM6mRMNq693G1gVWfk48WgJmdf+s4mjvYjnynVBSvUtqQmTSGBWFwqz+EObynH3O4eDwe92977aVRJXK/FY+nHPhDPA5EQb4DmSmY8sTJVziYBNrD+Uq0qhZLGUcbjiwsiAPUAOdgVSdn8o6EvENxRAFPh9YOmmcML7v4shikbKzXQAE/Q0Zt34dV9xyTkWpRuz1E3YTbdquNUcz2MjuHw2kNvoNgZuBBTFgRJKNZ8vkKTQ0wLHQtYYkI+BqjSrOtz2ar/bQjIQj0IKh5kTzTrk4iOube2frOwc2QzUO3XcXMwFlzrTnuPZjzP4f5KcU7pkknMOflCMYABv5pbgN0x9937lT6ABCWATh7qvq220bpVS4OCoZFOG8fbawIs83hL131ve/ZhKJ3zttfKJf0l4G1Go7U24PB3UxVj4zGLiLOeTzbpvuPiuP2sz6H4HiQbVdQ7M/SdiB9AOD1aUGZUM62cEUSiOs580h5R0/AgCEIX9e6ftqMlh0vvXlxA5rgPfU3GN8xOazxs6E8mtflcr8/0x5O/t0fTgS4ZfqV5aw2QtwDNg0vtYfyyyb8qp6aJFCWv/r+F12VGuxgO7EZMijDPpPsC2+lArsanmxgZPKNrTfV67VaazIZhSAjfPwLQ8Iv7IGFQd4IxZrfMso6oZHGvpt8OrnLrh5fOpL+WL2tptGWZhKkRIFI2qjT8HPKbsBC26TwBH275Rpw3jlW6XvLVg3sdAXsfvx79cR+6/jG/nadNuo1rbYniAaph575270OnvjxacPBhZoF/kTxvlmkFCnSjCun9wGDEo/9Mnl8V/v2J3TZd9FYMZo6PfdyJdSsz4JXEGituQ/mfEcTzj/II5OYqFsybt49/BCHonldYxemjVCSXJdyZk08ksX4vv44ISa+VLVT36j9hiJJv9eDRhYrLUtcF92NoK07ITdptQyNLnhR7eSpME3BIYAmLTCruFsPMf3h65W+5uj6/eJxRrovjyc9YccyqTFMIJGKEYlEc+mFaLOFa+ta90rYmdgDCEgg4zMuLFJib+Jf+8glNVriCVqLJZ5lysKMmoR1GX94pziIkjF6NfL6MK/TQlbJU4Fw6EWw3Z8+/MQnqzYM0qjFFQmZjarkPdce/oEnEsrPCRbJR03L5bg3z2ZfryNtabqYAz6TUdYUGNR0zAHxTqOct/BFSMDv1RCw6VC4eo5WtRrrGXy7ceUqvBvifWRr3UI5ztl6uBua/OWaE/1Uyfl3ycVBy0rZXQBQpuKoR7Fb4PCKP90x1ea+gVKXimZ6irv6RDKdiV95BS2I638ZYxVlGSxgq9Eg0Kt+2xR85MT+Szdc027INbegXo66NVe2kiXimTSXjPjnXai4tVEt7viWfb3KiaXBg4W23Ua88V6ooSqflBp0WkxCRDpjlloKVzDhfyCvN8s2lA/SSfw9YFjhn1M0sF1CQ/OlT2syOxONhpiYrrZziz+nqQ9t8BK5+MyN2M5v2elcROgIWMtNDM27SfL11NKRSQeKenx9guDnKEO0QF6Mp00EJkttq9qDaZSox/wnr4tsu1BQlS0r/zyWlKm+XEz81VOKzTlUGbR4AmDuFMmFJjcIwGDIavZC3K2TWXP7kynetIrNM3uqnHQQjIQ4N31TyfjjollRclwLKJYs6cj9RMIGiMpQ7sTKsANRPNBy4d9MuetPA76Q3ktHdy9nAXvdW78jV8XJJRVjEZDjUBdixE8yBHS/y3otb1H8ekIn2rDRDIJ7yRKhdpdGM3z56hl/7WTPsTZlHGaOeKvIew6WMWthVzGViSk67ljAaTSbaBUEln42G/0ag42AV0pvgHtWVKFnDEUvgWdwKs5rlD/RSORhsqJEfUg9j8s9TMcePG/qvj0NihtPsj95g+i2UobXqxA0BqUdW18a91JTXD/8+qVv6oWXOEA53bUzBZqsVOzIGbKA8hdTrujS7IXDobvUsfxkuy9g2J4xY74NKkl9rqNXFgHElJNyy83OO+5Ovtr9bY06CcjsdLAb+q8jcnEIfDg0K/KgHGUQKOzyO4qlNP6pgaL/TxvqoDj6z1C/gulj1xC4J+JwjcCXqgosGr4HMR4XR/pGV8Oa0k/8CrvTZQ+/v7Vp1fbWHfVxcboT04QX59bLC7iQtNH/TbDbekQZnwjWUyRXvwU2cnD5XOL35f2g8yr45XUQGoyqoACpdaaJdkjLsjMng2RNIuTBJkTrQK8nXrRtxi4jhLEE6X01JjzBpPAQEQocX204osq6tgGhAOBk1SxiyYTOoRK+10O+k1mXQ8zMbXQnCLNPKpf1QKGmy5JyLZbx7UHS+9YmLPr/r3aPSI9/ll1MFZ6f4IlQBfvCvFI1GUxanEgL0V5JfsVp5GO/Zwe3BjIlPLUHboHdAD3xnvuvY0DMH2d0mT1b834GgwUaXu59aP+ii+g8Z+5/uAeXn2g2LXmJkQ5j8G33sF+lofKIeZWfNN++qinr8N4Xb2PTYG9x86qiR5oeXfAeRbWi0oEShPZdqpbRVX0FNqHbGXg5pWvEiPoPgBR4PSldNZdkNsZ9i1CGm5XSmOZL6YmHLNRDOE9dYq1ncrNZkFdPNF3lVN+E2XRDAB2BmZnw1QMIAS0dZp8AqPKwSRTvatgR1m6+KK3Vj65qn66gByWDFk2i2IO1LsNL9ZeBet2os3ZM8ydNMDJ3W25f76wNl6VfSjVbqy89xBXxo2JxRZ8Nw79V5CSSRfFKcFs99xXw1KzedQrGh00tYAt4uuazs2wZ82+EmOSo63xzyOxKVB8M+ABduhHyD+oSmimQILCtJ++diLV4nc/ISc2HynVzt0McMj7JTzGSTa8QpxZ8ClkRmx/LuOL2iPmGHOxcmUHbj4qC3GpFSOYpxd7hgOllw6n38v7O0mkQG2ITvGe8r5yz1Vf7AIe5CfI7s//0sIO5PEi7VAea5CmvK4/7n4ZaicurlN6SMLPTO2JFqGMC+gK/JqmZSy585EMgXu28ud8uV06jlhFi2wjSh/AoXooQnEmT0z/6QH9qTyZhXLngLWzCPMrug/GHSt8dbC8ewRqogoOTcbbd5jNJAmf+5p9zpAOwQsEyI3Fi/FgZ6+0Urtt+9WqyJY5DK1aJq0H1xlVcT2Ebo/8nykNNmRpeBfgwq80AFIBrQvquAW3hjmLMd1UkW7IXg1hG9AiAuH8OoO46QXOrARGToGc3+razDk/UW0Kd4epZWeWQR7BNTbn2bwoPXzvzbvcL+0ufUgpdPGHMWLNVvqxTXX/TJFqWE/w2lAXuIIRxXqXqwZbvtT2DaslWPp1UdobOwG7NsS7OG1JtohReuC8tw45RNAvg6t5qh8yw6516cIerTKRQhCAnKZdNWDTZg21FVONTKlT5oJg1FOJGWcU0592C65WFFEwztCzLGp6mYtg7XbWzfeG9kbIVDXSllJFN0WDzogNUutMQZdjMrnwJIPh+Worcf3UEZ1zU2NpdKLfayAEbXOKAA47kU0YjqZ3cfND+FbnCss5iV0icnyWZvDbzHfyuWFED9vG0oL+TumJ1AU0Ak9YL6fv0sD0vC2B4Ldj0/Iugp0kPhB7I1ynYe4jjMe1TnPaqDkVFjdDXfkJALb/4cOWVZiZq3WtF0ObxcG8jDlWi5Tsr4720g3IQfHO9Zy5VGYPMftg6grQthtPhcGpHr7fyar0r55+8JNcgenWvg1gE2i2TfvWTTiwnfFh6keY+XYAWkGeeQemXW7pwiszU9OwexDQqLz8y5pEnYUY7OhF/omtaCE5Lg7Jdp5E63shzUlRGwsl79ix8E3dRAdsHuVDNzZfzwgQBiDDCxV8ExkB4J7gYjXnbbxbfsb8qBkOC0BaJ3erQiaVf6UTxP8G0Ix4Z2MGL8mIjzVkJkI3xU2JuxiUnl6rhA6UbtSnFHKgBBPm5dOhGbH19teUsu6Dv878POR+n9uj0Y0DqcZhzidbWDGwy4Vtp/9aZRLby1EIjVJBozuUGGa7kMYR6lGq2x3HoPBQ7kqG5rCtrLhc+VqxzWwegBs2PCxUis3d/HoazdYsmA+1fB2ar45OGAYaob1e+JPEHk1KZPmu+gOE13gqaj/mlGddiyP9WxLNmeAp6OcWFTiHd7pZ8pPQY/XovSM9w3V8fbzjNfY8ZcTNfOV7ZIgUWD0Kp5FTIq7v0E/5dbKRuL9ZsZziBL78qy7G5cOPs3qAa7mz/5avcnJaOPJpkEX8Psb+fXDk+8ytKtWnZOnMPBB6x6YtJDdluIDgI79CEKg7oOTWfu4jrXRAmcqIzn7HXpNw7RktyOMf2JP51AJBrqfNIZNERE4WurN1H850n0wJ63qWTjt065ka4o+kd9CmvUuAAQwrWVlNiNZYjGr6OvNGuyce3pAbDDrUwjbjBQtFIlKlXudofuozltN/DjhJFrj6wSvFqDmV1jKBCJdqlZnAeyZj+t8j37MJbgNZN1SEniLcFWmaLR4GzVcw0Boso5KCCuTzowPK6VjHkuClpSmZvf+M53vU/iruT6KkkIZOgmQdnFpwJq4W9kn8+XvMyansRyv8PfKf2MMi+xPszVdsWepxFb0FAbXkqJhlj7CaoZwm3slKQKG+WhQVY11qs5gzHVLp7iW+Vf5bFSCz5RgAnJs92JLTkwbtdDUpHoymhywt73JG9nk21kyeluT5O31gbJvB+1a1ppvKaAXWiSCRglNAbdbD5J5aBGpLxgTbP+77w7q+pOHoPnWRT7ZnmwxPPjHM/mCuVJw/A/ju7Xo96CVPVyBST+mKvrYXKTdhs+1pZZwrtxj6ELvV1Hb2moLnCgWpQFFNkS/tsRZCp9bUv3f3yeTRR4gCwUd24mm1vjGIl21051EElVYp2ChWbjR5OlMFZhzdxJOIdaW2m6eqFy9J9UAo6H2+tuRG9dy/lryAtSMF/q8T2jLPlir7u16jXkNTSROdPTcE2w86Y7HDw6ZvuLvxwVMeb/tZ7Lt+kdhfA9bu6lgTBmERQYJzTGxezwR3CpRhlrUALTCA5jzFG/AFWelH14UZlVSsOkSlYyyhyCSE/p+45lECt+Dp/19j17I+Q6GCR0sto07UN0h7l7q09/eQ/oHQbpRwX34d6QB/QfDm13BNgc3cNzIG9UJmlEvyAME2xn9VRUzHJORdlVejyjlzM38Wcmhm12zb5nRTvpLkyQtKVvTHVZ73CBZNrItJzA0NUEbzJcWB/Y9EUeNRi0INhpvSSxTNdmAj7SUXlbyPdqbJg6IzPMq2eu56bw8d5L4aor1Zsht0BuUFpRJMMJ25+nkbvs6HKJ4WOzDPeFl4fAmaV3RdkFzgoFnuvmBaOqn/GppAW6JfxOH+D+l5hfyZhVNg5Ck3cPU9pQeJ739A4uGn5sac1V//XSLjQj8pe3CQW9tBPw4kvAnhKmyyRCFNe8qtVmKJG0uJxb9xv1OGpFiNodOVOR7lUWV4meolr6RWg2161JV1G34ApWoJlqC1zSNIUCpXz64dYoLWQClFgS2O8IWUrFEOJIUDKZyocJjLWL9q+Aok/k36xY96xZgWLmb6DYOZM+cPO98s6qrpmiWbi2lY9DhdiBtX5sdo2E2V7sDY4HkFhBnMWZr0JCeaQ1W4feH4ctfsNWMv0oh9rxw2XXG79KJ2vuLqPXsB6Pu4bjA08KQ3uDxs9dZXq4RA/VZoQox5VfhHvAQhq3nD8m/253QH4RZ/gL7k1SXquyYWUjrq/jLJOzV7lJVBOZ0TNGfPjaxXfJlcugp8BwSvK3pG6Dloah3QTlHmTcihSyC6i1u4eAXckHmhCEbsA49hWp9Ww1Be1OFb0gRWiEyILs0+86LJyWQALtS45tjm/wTSa/SXMN30Z34ADfhu5KBRI/OuhOOspF1Bt9ZD8GmT8uqZ/6BJeqRdG3oeSByAlfsc+i2jCkfca/a2zv4RSh3U5ThU0Asi/P92QH8RyMTdDIEthn9NW3ysvr29CYqaISiXtizxh8lRURfpfYF6u88gyAVWdU8ySRbfRUGLW7R6Wzqw3N+HQ3hkXITFCpU+LZuXge4FekJMaG4paR2l0vCNTPF8uA4bsw/3l5cWc1no5/XuxpApb2JyCmpsaFc0P0uezv0KVXrDG3zjeSFy6gMta5B/auHLOwIfs3JHXkMpi+GDORiGLDNrLqJkbNfOyiNEntOI/oZEx5KQZLMVDwvCHXwdl0J+UFQy8OthSZidctXw2C4QxdOmA8ERJalVt9oJoMPoR7anA6UxpRs6n76hXM45szfTPrzT1yZfxd386ps4IY6/FGUc3nXs8SyoInc3nx1H8PTlb03yA7qkp6Ne5/Mw4/ju8kIZU0P5AgVY/zCaraQnskzh2PQOvKvkQt7oSXgoozQnkt1GsiBeXyE9MK/KLApIoMqxNct1/1L2YYySoPHkp9VGzMbuoX8bB8Xilj7vBT+JpB68/8mhcK5nh39T1+FJNdaIv/46Lx/Nr71tbSxO0UJwjE6tulJPZ2yzvdAGcmdYEj5ShJomQAJcEzD6uP0oyXV5ZtPPW0vfF0BWl+8XRIrulRQ76dQzxue9HSvPvhnf1MeEfNvcW+3e69nNTcqaFa0+TVoCOTAOdemcYxGbdhWRMpwjTWKu4njrkekSuaiFahrHV55Q1v2N/f0qM64BJy0GYuXfWGegQZg31zGjMMeOFpmdVrfjGFdbjyejtObcDSHgpwDhXOjnE/UKSgv0HQe22HhA4CssREmU7dOs+qu7pLmyGj6knpSM8gfO609in93fDVHP7L9nvnwrFYGsnoWPQUNcjgdmWmrcyUxs9QaNkpFLhuMtoMcLdcYhwvmBq7E/AJnlzk7merW347ve329Ougk5k/xq48ugNm82Oy/Xft1lHkLT7toZNXd/Z+ATvKUTOCfadj2CVMOh8ngHDtF3L+QJWmGtmNrksGjTV4MBaLPAlc+1QgC5CeyzPTGaMPOrAXhuLVjTc2Peudlnc4KMRhsjRnXKiLolT1u4ON9gdXsMlKD1VKQjWF/UyKHzU6VIhCm7JKfYeyafFnL1/QYSm3eaOvsPaZnrXIRiB2t4enVeTyG3fYtseZONXOIBXaZvVGrV1VA2EcsElH1I2BfYIg23F86JZFIcQs9FDb9KnYaq+XMqWAzfb6d9JZlw2uSiYBOftnsU6IeHBz35B3naxxY6ygmRsgb6MiEFu302p2jwVIa5iuljC7N2K4K2BRmek8KpmuFnqcIKJGj03qzCnLxJcz5R3incQmknGYv5MxOk5srOUS465fd7qmBQFa4k62vTT8pt2f8h8754v/JWUTLV7focSsDMvUWGncRyVLVGzbOOca2IVW7lLa6jyCg3W6NC0bVB8uijQ9ujLeYNyJHExKSHvJCSu3CQ9+RXNqWh+FIJUibWqPYyixDBL1/mxm+mulkd2CYC4Jtr+ImpgjGYrkObHcfj5+jJgM9yDOTfmdsBIfnB16C4x+CgthzH/Ie8PvNZMGSN9rz16NdXAgXVW+c3Q0/oqQgTb5ecBD2A1em2r64DMbRdZfm8fMUCJz4RePKRwy35pCxe2E8j5mnf6Xp2kzv61j6zHhCm8Zh49PLUSeX5VXtoZkKSH1jS2LJ8LCqsMeqmMcf/XR8WH6kYZ4KHSZQpZCOvXBJ8p4z5CSznFGXguCj08VVatAnLE4ANorf3AVf00qXuNwSOHduHYE2JcTX+O81xNZBXyGTMMsH741AK8eWQZ+I7yWVkJC4lbb/A6GGD5TcUWVmdgPqMbXskv9F9XShBk/Nm1otbZ16BCMEduahwp+f70pPTpHawdB72idju8y8lIryoTZ6aRgKxRc6ighxOmzSdBTy7xUL0vnrTir3nQXKCL2+eQf9btV7+LqWcJTbDH7u6P4D8tsjLD+VYJIbmMubQd982xjhhBa5DehDkfwFqPiLyCBUrYnbMfjteb1au26xM9wey4uMgvtK3cYqNhi3uN5fCYQsoKnGFXBz/tjjBeu46GcdSpEYu9qKi1vohjT8IAZ8KjxWrT0/I+PNljDjnGsldAlxMMs/P+aUq7XfoHIlUD6fkjuSzCh6kIesOF7UEo+/SJGVWZcfYZbqt7IXjKYdTvjbXv/d+XDv2spfBq96+g2NoMvlQAj9yS71zf4nznXe1aIfpqXeX5lPyJYbx5+JzfKib77rcXjpIOxCoZzxA8VVImx7mLaOVl+F1bJoJDTcM8fqb63AB4iiwJq+lk1eRJz9XD4Xz6T+/L0GWE+LC0fvPG1kp+nlH7ZY/oPtIyULpDewHxHTeI7kgzjGL0uaFdKVXt92kLJ7Jed7Ut8ysqhoT51lCYWEYZnAhxrmHvdjRz5QsXb7Sdix6xEYoyZXUz/WIqwo/MFxyWIl9wd1jqHnUW3zxKZ7oRaAFM8fvXnKfOqU2e5wmIvQTZQLl6DBQ9agCjUS31cTxsaNmAOoZPjsVfgkBbIKfOPq3/mbXKzis+QVBatVSaH0tKnI/c0UtLsH5qq7FfmAZ3GW8f5OimHb4wuLqmU7FMvSwbX9bBchRsmyjyBMiJOv4Vi3nYEpq5tP9h+8oOq423x0MwinnD/BOKwfygzg2O8Lv/yqu7INnDC/4jNpLkZnYZDn8TsC5AJ/OiOst8t6SJAnvqf8jUo7I1RMDtLcegS+lZtm57Q2KPcCfkC9QgV7DeadXymPwoD43oXS3Q7Hq5wexf1a8ztvlIQAAIN7iwFwIWuDI5UlxHKOy8c4/5uA6i85z5uZrDsI0kVqzF7liaZ2UU/evQmGwCTe1tzV5r/t3RzspeSlkV/YnKbHY5sMrS943ateUBuFW360IRw+hn9Q/kcaSyh1VWWc0/Z7S8F7LiMWLClBm+HfPiRg7dKCLA8s7rfBDMYf+zTSNulVcC+86ScIkJ+hEHp5VgZDSr+lIJRtnLJQoeWgQhlsIUnbwWgQl/a7m0co+lcYxu7ryiCYBsmzIZLk7bzq6DmsN0QIPgf9J7GJ52vaQHkoUgx+iRf84B5oL850R1N0yPF61hf5xWNdUur5vHARW7rSmcLao+En0tg5a+7P6JP+OuxzRGTi2fCQFYmua7GP1+JOiQqy6taxejo67O6gew+0f9JPBhWOo9dN0qH8/UkrnuXHeQHRK0XphAOZAxgXaiYhYg8Xi4fXDSwTa/8Qs1FLmxXLXsdpcib9/YOfr3NtTykFg8q92Eq79vi2WKb4Io8VHaNGtUBVOfzoWF8CMxw29jelSOzoRg0Cj1b/+2aJwr2qY1E8SZP98QAiDvZ0ZrsK3C5YjTFUDx3lNAubT48r2rJ+mkOipbvsp8rWNePdoQB07v1UyWpRGhvexLH3L57N7nyhPVlc4WZZM33o365+Q/Jypk487ehsvdlDaApo8WI+XKpnoGjvijz8/I1hZaRQTBpx6xKXI1q8O6tAAAANkaKAO9pbUgMX2k1l09NVoWIFawFWevbbD0cmYw3NbcxkzUPsmJ9uQKhvMQjhDLK4WBcr69VzTeef/UC0k98R8//daE9nXIMen0aZsrQZW6b5/5yvffiB4t1/z0gmbcoxdw4QE1bziRipK4H6bsgD7D6cKrHZEWQkJebOmkeV/nYekA3fVtre0jzXaSTDDJwhrAJdkKCHKHNJuOFcK6CTt5osOkcyFmxY0FgdlCzefJSnWvlu1kvCqbligdr6M8iGMthvrFeQvKIyfQ1pdD8vV81m2r/8zCnZlpYJZ4jTXPx3rpWkNcFyxmPzSiOgVqtrIDJK+Jh7EM51pq618i/QpahBv6LYp8Z7AMosJtzdMy6ngzb5Bp/S0M5Hp6vNWna9sImD+bAB6xEj/v2zUBLnc3wLlsvjzBM3+WmPrQDzZceLR5Xmj5c6dIr3QNXJ4zt5irwZADBmKUX/jwn0ppTjwaEbIMxIlyE+qB68cCq9Gl9qAOYyXzciIL8KB7W3sHsWfII55PHY68MfBkWAmmdO5PCXLF20Oe0c2ixlCoDDRGENjaSLZXDo0lTqBP6P3CR9KjwO7F2S00skyeH2rA3JpTIsdxJspJA3K4ESn/9o2Z9VAWDsjkm48c/imFjwsxaP1rOXIQdvczCYOJ+NUVpC4d4iNL/9IV/+93f/97W+zGAG8sAAAAAAA';


;

/* Zelô: pacotes de idioma do assistente.
 * Cada idioma tem DOIS blocos completos: "ui" (todos os textos mostrados) e "lex" (vocabulário para entender as frases).
 * As expressões em "lex" ficam em minúsculas e SEM acentos (o texto digitado é normalizado antes de comparar).
 * Para adicionar um idioma: copie um bloco, traduza e adapte (não só traduza: pense em como as pessoas falam nesse idioma),
 * registre o idioma em LANGUAGES (app.js) e rode ZeloApp.i18nCheck() no console para ver o que falta.
 * Sem um pacote completo, o assistente fica desligado nesse idioma, em vez de falar outro idioma. */
(function () {
    'use strict';
    var R = String.raw;
    var P = window.ZeloAssistantLang = window.ZeloAssistantLang || {};

    // ======================================================= PORTUGUÊS (BRASIL)
    P['pt-BR'] = {
        ui: {
            name: 'Zezé', sub: 'Assistente do Zelô', open: 'Abrir conversa com o Zezé', close: 'Fechar conversa',
            ph: 'Digite sua mensagem', send: 'Enviar', mic: 'Falar', listening: 'Ouvindo… pode falar',
            noMic: 'Seu navegador não permite usar o microfone aqui. Você pode digitar a mensagem normalmente.',
            micDenied: 'Não consegui acessar o microfone. Libere a permissão no navegador ou digite a mensagem.',
            noSpeech: 'Não ouvi nada. Toque no microfone e tente de novo.',
            micNet: 'O reconhecimento de voz precisa de conexão neste navegador. Tente digitar a mensagem.',
            saved: 'Lançado em {m}:', expense: 'Despesa', income: 'Receita', cotas: 'Cotas', times: 'x de', total: 'total', fixed: 'fixa todo mês', day: 'dia',
            undo: 'Desfazer último envio', undone: 'Pronto, desfiz o último envio.', noUndo: 'Não há envio recente para desfazer.',
            needAmount: 'Não encontrei o valor em: "{s}". Informe o valor e envie de novo.',
            needPrice: 'Para {t}, informe o valor da cota e envie de novo.',
            nothing: 'Não consigo responder a isso no momento.',
            balance: 'Saldo de {m}: {v}', inc: 'Receitas de {m}: {v}', exp: 'Despesas de {m}: {v}', wealth: 'Patrimônio acumulado até {m}: {v}',
            div: 'Dividendos estimados em {m}: {v}', divYear: 'Projeção em 12 meses: {v}', defExp: 'Despesa', defInc: 'Receita',
            typing: 'Zezé está pensando…',
            about: ['Eu sou o Zezé, assistente do Zelô. Posso ajudar com:', '• Registrar gastos, receitas e investimentos por texto ou voz, com vários itens separados por ponto e vírgula, compras parceladas ou recorrentes e compra de cotas (nome, valor e quantidade).', '• Mostrar resumos e análises: saldo, receitas, despesas, patrimônio, dividendos, gastos por categoria, maior gasto, comparação com o mês anterior, quanto ainda dá para gastar e o que está pendente.', '• Marcar uma fixa como contabilizada ou pendente, guardar valores em metas, cadastrar ativos e apagar ou corrigir o último lançamento.', '• Desfazer o último envio feito por aqui.', '• Dar dicas com base nos seus dados e avisar sobre contas fixas a vencer.', '• Responder dúvidas sobre o uso do app, com base na aba Ajuda.', '• Entender o que você fala pelo microfone e guardar o histórico da conversa neste aparelho (para apagar, diga "limpar conversa").'],
            hi: 'Olá, {p}!', fine: 'Tudo ótimo, obrigado por perguntar!', help: 'Como posso te ajudar hoje?', thanks: 'Por nada! Se precisar de mais alguma coisa, é só chamar.', bye: 'Até logo! Estarei aqui quando precisar.',
            greet: 'Olá, {p}! Como posso te ajudar hoje?', p0: 'bom dia', p1: 'boa tarde', p2: 'boa noite',
            stCounted: 'Contabilizada', stPending: 'Pendente', noPrev: 'Não há mês anterior para comparar.',
            catHdr: 'Gastos por categoria em {m}:', catLine: '{c}: {v} ({p}%)', catOne: 'Em {m} você gastou {v} com {c} ({p}% das despesas, {n} lançamento(s)).', catNone: 'Não há gastos em {c} em {m}.', catPrev: 'Mês anterior: {v} ({d}).', noExp: 'Não há despesas contabilizadas em {m}.',
            big: 'Maior gasto de {m}: {t} · {v} ({c}).', cmpExp: 'Despesas: {v}. Mês anterior: {p} ({d}).', cmpInc: 'Receitas: {v}. Mês anterior: {p} ({d}).', cmpBal: 'Saldo: {v}. Mês anterior: {p} ({d}).',
            left: 'Sobra do mês: {v}.', leftPend: 'Ainda há {v} em despesas pendentes.', leftCan: 'Depois delas, você ainda pode gastar {v}.', leftNeg: 'Com as pendentes, o mês fica no negativo em {v}.', leftFree: 'Sem despesas pendentes. Você ainda pode gastar até {v}.', leftNone: 'Não há folga para novos gastos neste mês.',
            pendHdr: 'Pendentes em {m}:', pendNone: 'Nenhuma pendência em {m}.', dayN: 'dia {n}',
            tipHdr: 'Dicas para {m}:', tipNone: 'Ainda não há dados suficientes. Lance suas receitas e despesas e eu monto dicas para você.',
            tipNoInc: 'Você ainda não lançou receitas em {m}; sem elas o saldo fica incompleto.', tipNeg: 'Suas despesas passaram das receitas em {v}. Revise os maiores gastos, a começar por {c}.', tipLow: 'Sobraram só {p}% da receita. Uma referência comum é guardar pelo menos 10%.', tipGood: 'Você guardou {p}% da receita. Vale destinar parte a uma meta ou a cotas.',
            tipTop: '{c} concentra {p}% dos seus gastos. É a categoria com mais espaço para economizar.', tipFixed: 'As despesas fixas são {p}% do total, o que deixa pouca margem para cortes.', tipReserve: 'Seu patrimônio cobre cerca de {n} mês(es) de despesas. A referência para reserva de emergência é de 3 a 6 meses.', tipDiv: 'Seus dividendos estimados cobrem {p}% das despesas do mês.', tipPend: 'Há {n} item(ns) pendente(s), somando {v}, ainda fora dos totais.',
            markOk: 'Pronto: {t} agora está {s} em {m}.', markSame: '{t} já está {s}.', markNone: 'Não achei esse lançamento em {m}. Diga o nome dele.', markMany: 'Encontrei mais de um: {l}. Diga qual deles.',
            goalOk: 'Guardei {v} na meta {g}. Agora são {r} de {tt} ({p}%).', goalNone: 'Não achei essa meta. Suas metas: {l}.', goalEmpty: 'Você ainda não tem metas cadastradas.', goalAmount: 'Quanto você quer guardar na meta {g}?',
            delAsk: 'Apagar {t} ({v})? Responda sim ou não.', delAskGroup: 'Apagar {t} e as {n} parcelas? Responda sim ou não.', delOk: 'Apaguei {t}.', delNo: 'Tudo bem, mantive o lançamento.', delNone: 'Não há lançamentos para apagar.',
            corrOk: 'Corrigi {t}: agora {v}.', corrGroup: 'Corrigi {t}: total de {v} em {n} parcelas de {p}.', corrCat: 'Corrigi a categoria de {t} para {c}.', corrNone: 'Diga o novo valor ou a nova categoria do último lançamento.',
            assetOk: 'Cadastrei {a} com dividendo de {v} por cota. Para lançar cotas, é só escrever a compra aqui.', assetExists: 'O ativo {a} já está cadastrado.', assetNeed: 'Informe o código do ativo (termina em 11) e o dividendo por cota.', assetDiv: 'Qual é o dividendo por cota de {a}?',
            cleared: 'Conversa apagada deste aparelho.', noticeHdr: 'Atenção às contas a vencer:', today: 'hoje', tomorrow: 'amanhã', inDays: 'em {k} dias'
        },
        lex: {
            stop: 'paguei pago pagar pagou gastei gastar gastou comprei comprar comprou compra comprado registre registrar registra lance lancar lanca adicione adicionar anote anotar coloque inclua incluir recebi recebido receber recebeu ganhei ganhar ganhou investi investir depositei transferi fiz foi deu custou custa saiu entrou fixa fixo recorrente mensal mensalmente parcelado parcelada parcelas parcela vezes vez de do da dos das no na nos nas em com para pra pro por pelo pela a o as os um uma uns umas ao aos e que meu minha meus minhas ate cada mais reais real rs r dia hoje ontem anteontem amanha agora semana semanas mes meses ano anos passado passada proximo proxima atras janeiro fevereiro marco abril maio junho julho agosto setembro outubro novembro dezembro segunda terca quarta quinta sexta sabado domingo cotas cota unidades unidade un',
            incomeRe: R`\b(recebi|recebido|recebeu|receber|receita|salario|ganhei|ganhou|renda|freela|freelance|entrada|rendimento|bonus|decimo terceiro|reembolso|lucro|vendi)\b`,
            salaryRe: R`salario`, freelanceRe: R`freela|freelance|projeto`, extraRe: R`extra|bonus|presente|venda|vendi|reembolso|decimo`,
            recurRe: R`\b(todo\s+mes|todos\s+os\s+meses|mensal|mensalmente|recorrente|fix[oa]|cada\s+mes)\b`,
            inst: [R`\b(\d{1,3})\s*x\b`, R`\b(\d{1,3})\s*(?:vezes|parcelas?|prestacoes)\b`, R`\bparcelad[oa]\s+em\s+(\d{1,3})\b`],
            dueDay: R`\bdia\s+(\d{1,2})\b`, dueRecur: R`\btodo\b`,
            timeRe: [R`\b(semana|mes|ano)\s+(passad[oa]|que\s+vem|atras)\b`, R`\b(esta|essa|nesta|nessa|proxim[oa]|ultim[oa])\s+(semana|mes|ano)\b`, R`\bfim\s+de\s+semana\b`, R`\b\d{1,2}/\d{1,2}(/\d{2,4})?\b`],
            spoken: R`\s*ponto e virgula\s*`, qtyWords: R`cotas?|unidades?|un\b`,
            curPre: R`r\$|us\$|\$|€|£`, curPost: R`reais|real|rs|dolares?|euros?`, thousand: R`mil|k`,
            qBalance: R`saldo|balanco|sobra|sobrou`, qIncome: R`receitas?|ganhos|entradas`, qExpense: R`despesas?|gastos?|saidas`, qWealth: R`patrimonio|acumulado`, qDividends: R`dividendos?|proventos|renda passiva`, qSummary: R`resumo|geral|tudo`,
            fill: 'como vai esta anda ficou tenho tem hoje agora quero saber sobre meu minha meus minhas do da de dos das mes atual total qual quais quanto quanta e o a os as valor valores ver mostrar mostre me estimado estimados estimada ativo periodo resumo geral tudo saldo balanco sobra sobrou receita receitas ganhos entradas despesa despesas gasto gastos saidas patrimonio acumulado dividendo dividendos proventos renda passiva',
            about: R`\b(o que (voce|vc|a zeze|o zeze|ele|ela) (faz|pode fazer|sabe fazer|consegue fazer)|quais (sao )?(as )?(suas|tuas|dela|dele) (funcoes|funcionalidades|habilidades|capacidades)|em que (voce|vc) (pode )?(me )?ajudar?|como (voce|vc) (pode|consegue) (me )?ajudar|pra que (voce |a zeze |o zeze )?serve|para que (voce |a zeze |o zeze )?serve|quem (e|eh) (voce|vc|a zeze|o zeze)|o que (e|eh) (a |o )?zeze)\b`,
            aboutExact: R`^(funcoes|suas funcoes|funcionalidades|o que voce faz|zeze funcoes)$`,
            talkOk: 'oi ola eae eai hey salve opa bom boa dia tarde noite tudo bem td certo como vai voce vc esta ta tal que obrigado obrigada obg brigado valeu vlw muito demais mesmo pela pelo ajuda atencao a e o tchau flw falou adeus ate mais logo amanha zeze ze zez',
            talkGreet: R`\b(oi|ola|eae|eai|hey|salve|opa|bom dia|boa tarde|boa noite)\b`, talkHow: R`\b(tudo bem|td bem|tudo certo|como vai|como voce esta|como esta|como vc esta)\b`,
            talkThanks: R`\b(obrigad[oa]|obg|brigado|valeu|vlw|agradeco)\b`, talkBye: R`\b(tchau|flw|falou|adeus|ate mais|ate logo|ate amanha)\b`,
            aBig: R`\b(maior|mais alto|mais caro)\b.*\b(gasto|despesa|compra)\b`, aLeft: R`\b(sobr(a|ou|ando)|posso gastar|ainda posso|quanto (me )?resta|resta)\b`,
            aPend: R`\b(pendent\w*|vencimento\w*|vencer|a pagar|contas fixas)\b`, aCompare: R`\b(compar\w*|mes (passado|anterior)|ultimo mes|versus|vs)\b`,
            aByCat: R`\b(por categoria|categorias?)\b`, aSpend: R`\b(gast\w*|despes\w*|quanto|total)\b`,
            skipFaq: R`\b(o que e|o que significa|como funciona|para que serve|pra que serve)\b`,
            howTo: R`^(como (marcar|fazer|faco|posso|criar|adicionar|registrar|apagar|corrigir|editar|usar|cadastrar)|o que|onde|quando|qual|quais|por que|porque|posso|pode|existe)\b`,
            howToAnalytics: R`^(como (marcar|fazer|faco|posso|criar|adicionar|registrar|apagar|corrigir|editar|usar|cadastrar)|o que|posso|pode|onde|por que|porque)\b`,
            question: R`^(como|o que|oq|qual|quais|onde|quando|por que|porque|posso|pode|existe|tem como|preciso)\b`,
            tips: R`\b(dica|dicas|conselh\w+|sugest\w+|como economizar|o que (posso|devo) melhorar|como estou|analise|avali\w+|saude financeira)\b`,
            mVerb: R`\b(contabiliz\w*|marc\w+|deix\w+|coloc\w+|mud\w+|troc\w+|pass\w+|conclu\w+|quit\w+)\b`, mPend: R`\bpendent\w*`, mCounted: R`\b(contabiliz\w*|concluid\w*|pag[ao]|quitad\w*)\b`,
            mExtra: 'marcar marque marca deixar deixe colocar coloque mudar mude trocar troque passar passe contabilizar contabilize contabilizada contabilizado pendente pendentes concluir conclua concluida concluido quitar quite quitada paga pago como status item lancamento despesa receita fixa fixo conta',
            gVerb: R`\b(guard\w+|coloc\w+|adicion\w+|aport\w+|reserv\w+|deposit\w+|separ\w+)\b`, gNoun: R`\b(meta|metas|objetivo|objetivos)\b`,
            gExtra: 'guardar guarde colocar coloque adicionar adicione aportar aporte reservar reserve depositar deposite separar separe meta metas objetivo objetivos valor reais real',
            lLast: R`\bultim[oa]\b`, lDel: R`\b(apag\w+|exclu\w+|delet\w+|remov\w+)\b`, lCorr: R`\b(corrig\w+|mud\w+|alter\w+|troc\w+|ajust\w+|edit\w+)\b`,
            asNoun: R`\bativo\b`, asVerb: R`\b(cadastr\w+|registr\w+|cri\w+|adicion\w+|novo|nova)\b`,
            yes: R`^(sim|s|pode|pode apagar|confirmo|isso|claro|ok)$`, no: R`^(nao|n|cancela|cancelar|deixa|deixa quieto)$`,
            clearVerb: R`limp\w+|apag\w+|exclu\w+`, clearNoun: R`conversa|historico|chat`,
            undo: R`^(desfaz(er)?|desfaca|voltar|desfazer (o )?ultimo (envio|lancamento)|cancelar (o )?ultimo (envio|lancamento))$`,
            faqSyn: { esconder: 'ocultar', escondo: 'ocultar', copia: 'backup', salvar: 'backup exportar', celular: 'navegador', telefone: 'navegador' },
            faqStop: 'como que qual quais onde quando porque posso pode podem fazer faco fazem esta estao ser tem tenho isso essa esse este nao sim meu minha uso usar usa mais muito tambem sobre funciona funcionam significa significam calculado calculada calcula aparece diferenca uma uns umas dos das nos nas com para por pelo pela ate ainda estou preciso quero gostaria saber ver abrir feito',
            catSyn: { 'Alimenta\u00e7\u00e3o': 'comida mercado restaurante lanche ifood', 'Transporte': 'uber gasolina combustivel onibus', 'Sa\u00fade': 'remedio farmacia medico', 'Moradia': 'aluguel condominio casa', 'Lazer': 'cinema diversao' }
        }
    };

    // ======================================================= ENGLISH
    P['en'] = {
        ui: {
            name: 'Zezé', sub: 'Zelô assistant', open: 'Open chat with Zezé', close: 'Close chat',
            ph: 'Type your message', send: 'Send', mic: 'Speak', listening: 'Listening… go ahead',
            noMic: 'Your browser does not allow the microphone here. You can type your message instead.',
            micDenied: 'I could not reach the microphone. Allow it in the browser or type your message.',
            noSpeech: 'I did not hear anything. Tap the microphone and try again.',
            micNet: 'Voice recognition needs a connection in this browser. Try typing instead.',
            saved: 'Saved in {m}:', expense: 'Expense', income: 'Income', cotas: 'Shares', times: 'x of', total: 'total', fixed: 'monthly', day: 'day',
            undo: 'Undo last submission', undone: 'Done, I undid the last submission.', noUndo: 'There is no recent submission to undo.',
            needAmount: 'I could not find the amount in: "{s}". Add the amount and send it again.',
            needPrice: 'For {t}, give the share price and send it again.',
            nothing: 'I can\'t answer that right now.',
            balance: 'Balance for {m}: {v}', inc: 'Income for {m}: {v}', exp: 'Expenses for {m}: {v}', wealth: 'Accumulated wealth up to {m}: {v}',
            div: 'Estimated dividends in {m}: {v}', divYear: '12-month projection: {v}', defExp: 'Expense', defInc: 'Income',
            typing: 'Zezé is thinking…',
            about: ['I am Zezé, the Zelô assistant. I can help with:', '• Recording expenses, income and investments by text or voice, with several items separated by semicolons, installment or recurring purchases, and share purchases (name, price and quantity).', '• Summaries and analysis: balance, income, expenses, wealth, dividends, spending by category, biggest expense, comparison with the previous month, how much you can still spend and what is pending.', '• Marking a fixed item as counted or pending, putting money into goals, registering assets, and deleting or fixing the last entry.', '• Undoing the last submission made here.', '• Giving tips based on your data and warning about bills coming due.', '• Answering questions about how to use the app, based on the Help tab.', '• Understanding what you say through the microphone and keeping the conversation history on this device (to erase it, say "clear conversation").'],
            hi: 'Hello, {p}!', fine: 'I\'m great, thanks for asking!', help: 'How can I help you today?', thanks: 'You\'re welcome! If you need anything else, just ask.', bye: 'See you soon! I\'ll be here when you need me.',
            greet: 'Hello, {p}! How can I help you today?', p0: 'good morning', p1: 'good afternoon', p2: 'good evening',
            stCounted: 'Counted', stPending: 'Pending', noPrev: 'There is no previous month to compare.',
            catHdr: 'Spending by category in {m}:', catLine: '{c}: {v} ({p}%)', catOne: 'In {m} you spent {v} on {c} ({p}% of expenses, {n} entries).', catNone: 'No spending on {c} in {m}.', catPrev: 'Previous month: {v} ({d}).', noExp: 'No counted expenses in {m}.',
            big: 'Biggest expense in {m}: {t} · {v} ({c}).', cmpExp: 'Expenses: {v}. Previous month: {p} ({d}).', cmpInc: 'Income: {v}. Previous month: {p} ({d}).', cmpBal: 'Balance: {v}. Previous month: {p} ({d}).',
            left: 'Left this month: {v}.', leftPend: 'There are still {v} in pending expenses.', leftCan: 'After them, you can still spend {v}.', leftNeg: 'With the pending ones, the month ends {v} in the red.', leftFree: 'No pending expenses. You can still spend up to {v}.', leftNone: 'There is no room for new spending this month.',
            pendHdr: 'Pending in {m}:', pendNone: 'Nothing pending in {m}.', dayN: 'day {n}',
            tipHdr: 'Tips for {m}:', tipNone: 'Not enough data yet. Add your income and expenses and I will put together tips.',
            tipNoInc: 'You have not added income for {m}; without it the balance is incomplete.', tipNeg: 'Your expenses exceeded income by {v}. Review the biggest ones, starting with {c}.', tipLow: 'Only {p}% of income was left. A common benchmark is saving at least 10%.', tipGood: 'You saved {p}% of income. Consider putting part into a goal or shares.',
            tipTop: '{c} concentrates {p}% of your spending. It is the category with the most room to save.', tipFixed: 'Fixed expenses are {p}% of the total, leaving little room to cut.', tipReserve: 'Your wealth covers about {n} month(s) of expenses. The emergency reserve benchmark is 3 to 6 months.', tipDiv: 'Your estimated dividends cover {p}% of the month’s expenses.', tipPend: 'There are {n} pending item(s), totaling {v}, still outside the totals.',
            markOk: 'Done: {t} is now {s} in {m}.', markSame: '{t} is already {s}.', markNone: 'I could not find that entry in {m}. Tell me its name.', markMany: 'I found more than one: {l}. Tell me which.',
            goalOk: 'I put {v} into the goal {g}. It is now {r} of {tt} ({p}%).', goalNone: 'I could not find that goal. Your goals: {l}.', goalEmpty: 'You have no goals yet.', goalAmount: 'How much do you want to put into the goal {g}?',
            delAsk: 'Delete {t} ({v})? Answer yes or no.', delAskGroup: 'Delete {t} and its {n} installments? Answer yes or no.', delOk: 'Deleted {t}.', delNo: 'Okay, I kept the entry.', delNone: 'There are no entries to delete.',
            corrOk: 'Fixed {t}: now {v}.', corrGroup: 'Fixed {t}: total {v} in {n} installments of {p}.', corrCat: 'Changed the category of {t} to {c}.', corrNone: 'Tell me the new amount or category for the last entry.',
            assetOk: 'Registered {a} with a dividend of {v} per share. To add shares, just write the purchase here.', assetExists: 'The asset {a} is already registered.', assetNeed: 'Give the asset code (ends in 11) and the dividend per share.', assetDiv: 'What is the dividend per share of {a}?',
            cleared: 'Conversation deleted from this device.', noticeHdr: 'Heads-up on bills coming due:', today: 'today', tomorrow: 'tomorrow', inDays: 'in {k} days'
        },
        lex: {
            stop: 'paid pay spent spend bought buy received receive got earned the an a of my to in on at for with monthly every month today yesterday tomorrow day each shares share purchase purchased invested invest deposited transferred bill dollars bucks and from by new january february march april may june july august september october november december monday tuesday wednesday thursday friday saturday sunday this that last next ago was were is are',
            incomeRe: R`\b(received|receive|income|salary|earned|earn|paycheck|wage|wages|bonus|refund|reimbursement|freelance|sold|revenue|profit|got paid)\b`,
            salaryRe: R`salary|paycheck|wage`, freelanceRe: R`freelance|project|gig`, extraRe: R`extra|bonus|gift|sale|sold|refund`,
            recurRe: R`\b(every\s+month|monthly|recurring|each\s+month|fixed)\b`,
            inst: [R`\b(\d{1,3})\s*x\b`, R`\b(\d{1,3})\s*(?:installments?|payments?|times|months)\b`, R`\bin\s+(\d{1,3})\s+(?:installments?|payments?)\b`],
            dueDay: R`\b(?:day|on the)\s+(\d{1,2})(?:st|nd|rd|th)?\b`, dueRecur: R`\b(every|each)\b`,
            timeRe: [R`\b(last|next|this)\s+(week|month|year|weekend)\b`, R`\b\d+\s+(days?|weeks?|months?)\s+ago\b`, R`\b\d{1,2}/\d{1,2}(/\d{2,4})?\b`],
            spoken: R`\s*semi-?colon\s*`, qtyWords: R`shares?|units?|pcs`,
            curPre: R`us\$|r\$|\$|€|£`, curPost: R`dollars?|bucks|usd|euros?|eur|pounds?|gbp|brl|reais`, thousand: R`thousand|k|grand`,
            qBalance: R`balance|left over|remaining`, qIncome: R`income|earnings|revenue`, qExpense: R`expenses?|spending|spent`, qWealth: R`wealth|net worth|accumulated`, qDividends: R`dividends?|passive income`, qSummary: R`summary|overview|everything`,
            fill: 'how is are my the of this current month total what which how much show me see estimated period summary overview everything balance left over remaining income earnings revenue expense expenses spending spent wealth net worth accumulated dividend dividends passive',
            about: R`\b(what (can|do) you do|who are you|what are your (functions|features|abilities)|how can you help( me)?|what are you for|what is zeze|your (functions|features))\b`,
            aboutExact: R`^(functions|your functions|features|what can you do)$`,
            talkOk: 'hi hello hey good morning afternoon evening night how are you doing thanks thank you very much so for the help bye goodbye see later zeze ze zez a my friend appreciate it',
            talkGreet: R`\b(hi|hello|hey|good morning|good afternoon|good evening)\b`, talkHow: R`\b(how are you|how are you doing|how is it going|whats up|how do you do)\b`,
            talkThanks: R`\b(thanks|thank|thx|cheers|appreciate)\b`, talkBye: R`\b(bye|goodbye|see you|see ya|later|good night)\b`,
            aBig: R`\b(biggest|largest|highest|most expensive)\b.*\b(expense|purchase|spending|cost)\b`, aLeft: R`\b(left over|how much (can|could) i (still )?spend|can i (still )?spend|remaining|what is left)\b`,
            aPend: R`\b(pending|due|upcoming|bills|to pay|outstanding)\b`, aCompare: R`\b(compar\w*|last month|previous month|versus|vs)\b`,
            aByCat: R`\b(by category|categor(y|ies))\b`, aSpend: R`\b(spen\w*|expens\w*|how much|total)\b`,
            skipFaq: R`\b(what does|what is a|what are|how does|how do)\b`,
            howTo: R`^(how (do|can|to)|what|where|when|which|why|can i|is there|does)\b`,
            howToAnalytics: R`^(how (do|can|to)|what does|can i|where|why)\b`,
            question: R`^(how|what|which|where|when|why|can i|do i|is there|does|do you)\b`,
            tips: R`\b(tips?|advice|suggest\w*|how to save|what (can|should) i improve|how am i doing|analy[sz]e|assess\w*|financial health)\b`,
            mVerb: R`\b(mark|set|put|leave|change|switch|count|settle)\b`, mPend: R`\bpending\b`, mCounted: R`\b(counted|count|paid|settled|done|completed)\b`,
            mExtra: 'mark set put leave change switch count counted pending paid settled done completed as to bill expense income fixed item entry status please',
            gVerb: R`\b(put|save|add|deposit|set aside|reserve|contribute)\b`, gNoun: R`\b(goal|goals|target|objective)\b`,
            gExtra: 'put save add deposit set aside reserve contribute goal goals target objective into toward towards dollars',
            lLast: R`\b(last|latest|most recent)\b`, lDel: R`\b(delete|remove|erase|cancel)\b`, lCorr: R`\b(fix|correct|change|edit|update|adjust)\b`,
            asNoun: R`\b(asset|stock|fund)\b`, asVerb: R`\b(register|add|create|new|sign up)\b`,
            yes: R`^(yes|y|yep|yeah|sure|ok|okay|confirm|go ahead)$`, no: R`^(no|n|nope|cancel|never mind|leave it)$`,
            clearVerb: R`clear|delete|erase|reset`, clearNoun: R`conversation|chat|history`,
            undo: R`^(undo|undo (the )?last (submission|entry)|revert|go back)$`,
            faqSyn: { copy: 'backup export', save: 'backup export', phone: 'browser', remove: 'delete', conceal: 'hide' },
            faqStop: 'how what which where when why can does the this that you your with have for are not and its my use used using do it to an in on of is be zeze',
            catSyn: { 'Alimenta\u00e7\u00e3o': 'food groceries grocery restaurant snack lunch dinner', 'Transporte': 'uber gas fuel bus taxi transport', 'Sa\u00fade': 'medicine pharmacy doctor health', 'Moradia': 'rent housing home', 'Lazer': 'movies cinema fun leisure entertainment' }
        }
    };

    // ======================================================= DEUTSCH
    P['de'] = {
        ui: {
            name: 'Zezé', sub: 'Zelô-Assistent', open: 'Chat mit Zezé öffnen', close: 'Chat schließen',
            ph: 'Nachricht eingeben', send: 'Senden', mic: 'Sprechen', listening: 'Ich höre zu…',
            noMic: 'Ihr Browser erlaubt hier kein Mikrofon. Sie können die Nachricht tippen.',
            micDenied: 'Kein Zugriff auf das Mikrofon. Erlauben Sie es im Browser oder tippen Sie die Nachricht.',
            noSpeech: 'Ich habe nichts gehört. Tippen Sie auf das Mikrofon und versuchen Sie es erneut.',
            micNet: 'Die Spracherkennung braucht in diesem Browser eine Verbindung. Bitte tippen.',
            saved: 'Gebucht für {m}:', expense: 'Ausgabe', income: 'Einnahme', cotas: 'Anteile', times: 'x à', total: 'gesamt', fixed: 'monatlich fix', day: 'Tag',
            undo: 'Letzte Eingabe rückgängig', undone: 'Erledigt, die letzte Eingabe wurde rückgängig gemacht.', noUndo: 'Keine aktuelle Eingabe zum Rückgängigmachen.',
            needAmount: 'Ich habe keinen Betrag gefunden in: "{s}". Bitte den Betrag ergänzen und erneut senden.',
            needPrice: 'Für {t} bitte den Kurs angeben und erneut senden.',
            nothing: 'Das kann ich im Moment nicht beantworten.',
            balance: 'Saldo {m}: {v}', inc: 'Einnahmen {m}: {v}', exp: 'Ausgaben {m}: {v}', wealth: 'Gesamtvermögen bis {m}: {v}',
            div: 'Geschätzte Dividenden {m}: {v}', divYear: 'Prognose 12 Monate: {v}', defExp: 'Ausgabe', defInc: 'Einnahme',
            typing: 'Zezé denkt nach…',
            about: ['Ich bin Zezé, der Zelô-Assistent. Ich helfe bei:', '• Erfassen von Ausgaben, Einnahmen und Anlagen per Text oder Sprache: mehrere Einträge mit Semikolon, Raten- oder wiederkehrende Käufe und Anteilskäufe (Name, Kurs und Menge).', '• Übersichten und Analysen: Saldo, Einnahmen, Ausgaben, Vermögen, Dividenden, Ausgaben nach Kategorie, größte Ausgabe, Vergleich mit dem Vormonat, wie viel Sie noch ausgeben können und was aussteht.', '• Fixposten als verbucht oder ausstehend markieren, Beträge in Ziele legen, Wertpapiere erfassen und die letzte Buchung löschen oder korrigieren.', '• Die letzte Eingabe von hier rückgängig machen.', '• Tipps auf Basis Ihrer Daten geben und vor bald fälligen Rechnungen warnen.', '• Fragen zur Nutzung der App beantworten, basierend auf dem Hilfe-Tab.', '• Verstehen, was Sie ins Mikrofon sagen, und den Gesprächsverlauf auf diesem Gerät speichern (zum Löschen sagen Sie "Unterhaltung löschen").'],
            hi: 'Hallo, {p}!', fine: 'Mir geht es bestens, danke der Nachfrage!', help: 'Wie kann ich Ihnen heute helfen?', thanks: 'Gern geschehen! Wenn Sie noch etwas brauchen, melden Sie sich einfach.', bye: 'Bis bald! Ich bin da, wenn Sie mich brauchen.',
            greet: 'Hallo, {p}! Wie kann ich Ihnen heute helfen?', p0: 'guten Morgen', p1: 'guten Tag', p2: 'guten Abend',
            stCounted: 'Verbucht', stPending: 'Ausstehend', noPrev: 'Es gibt keinen Vormonat zum Vergleichen.',
            catHdr: 'Ausgaben nach Kategorie in {m}:', catLine: '{c}: {v} ({p}%)', catOne: 'In {m} haben Sie {v} für {c} ausgegeben ({p}% der Ausgaben, {n} Buchung(en)).', catNone: 'Keine Ausgaben für {c} in {m}.', catPrev: 'Vormonat: {v} ({d}).', noExp: 'Keine verbuchten Ausgaben in {m}.',
            big: 'Größte Ausgabe in {m}: {t} · {v} ({c}).', cmpExp: 'Ausgaben: {v}. Vormonat: {p} ({d}).', cmpInc: 'Einnahmen: {v}. Vormonat: {p} ({d}).', cmpBal: 'Saldo: {v}. Vormonat: {p} ({d}).',
            left: 'Übrig in diesem Monat: {v}.', leftPend: 'Es stehen noch {v} an ausstehenden Ausgaben an.', leftCan: 'Danach können Sie noch {v} ausgeben.', leftNeg: 'Mit den ausstehenden Ausgaben liegt der Monat {v} im Minus.', leftFree: 'Keine ausstehenden Ausgaben. Sie können noch bis zu {v} ausgeben.', leftNone: 'In diesem Monat gibt es keinen Spielraum für neue Ausgaben.',
            pendHdr: 'Ausstehend in {m}:', pendNone: 'Nichts ausstehend in {m}.', dayN: 'Tag {n}',
            tipHdr: 'Tipps für {m}:', tipNone: 'Noch nicht genug Daten. Erfassen Sie Einnahmen und Ausgaben, dann stelle ich Tipps zusammen.',
            tipNoInc: 'Für {m} haben Sie noch keine Einnahmen erfasst; ohne sie ist der Saldo unvollständig.', tipNeg: 'Ihre Ausgaben lagen {v} über den Einnahmen. Prüfen Sie die größten, beginnend mit {c}.', tipLow: 'Nur {p}% der Einnahmen blieben übrig. Als Richtwert gelten mindestens 10% Sparquote.', tipGood: 'Sie haben {p}% der Einnahmen gespart. Ein Teil könnte in ein Ziel oder in Anteile fließen.',
            tipTop: '{c} macht {p}% Ihrer Ausgaben aus. Hier ist am meisten Sparpotenzial.', tipFixed: 'Fixkosten machen {p}% der Ausgaben aus, das lässt wenig Spielraum zum Kürzen.', tipReserve: 'Ihr Vermögen deckt etwa {n} Monat(e) Ausgaben. Als Notfallreserve gelten 3 bis 6 Monate.', tipDiv: 'Ihre geschätzten Dividenden decken {p}% der Monatsausgaben.', tipPend: 'Es gibt {n} ausstehende(n) Eintrag/Einträge über {v}, noch nicht in den Summen.',
            markOk: 'Erledigt: {t} ist jetzt {s} in {m}.', markSame: '{t} ist bereits {s}.', markNone: 'Ich habe diese Buchung in {m} nicht gefunden. Nennen Sie den Namen.', markMany: 'Ich habe mehrere gefunden: {l}. Welche meinen Sie?',
            goalOk: '{v} in das Ziel {g} gelegt. Jetzt {r} von {tt} ({p}%).', goalNone: 'Dieses Ziel habe ich nicht gefunden. Ihre Ziele: {l}.', goalEmpty: 'Sie haben noch keine Ziele angelegt.', goalAmount: 'Wie viel möchten Sie in das Ziel {g} legen?',
            delAsk: '{t} ({v}) löschen? Antworten Sie mit ja oder nein.', delAskGroup: '{t} und die {n} Raten löschen? Antworten Sie mit ja oder nein.', delOk: '{t} gelöscht.', delNo: 'In Ordnung, ich habe die Buchung behalten.', delNone: 'Es gibt keine Buchungen zum Löschen.',
            corrOk: '{t} korrigiert: jetzt {v}.', corrGroup: '{t} korrigiert: gesamt {v} in {n} Raten zu {p}.', corrCat: 'Kategorie von {t} auf {c} geändert.', corrNone: 'Nennen Sie den neuen Betrag oder die neue Kategorie der letzten Buchung.',
            assetOk: '{a} mit einer Dividende von {v} pro Anteil erfasst. Um Anteile hinzuzufügen, schreiben Sie den Kauf einfach hier.', assetExists: 'Der Wert {a} ist bereits erfasst.', assetNeed: 'Nennen Sie den Code des Wertpapiers (endet auf 11) und die Dividende pro Anteil.', assetDiv: 'Wie hoch ist die Dividende pro Anteil von {a}?',
            cleared: 'Unterhaltung von diesem Gerät gelöscht.', noticeHdr: 'Achtung, bald fällige Rechnungen:', today: 'heute', tomorrow: 'morgen', inDays: 'in {k} Tagen'
        },
        lex: {
            stop: 'bezahlt bezahlen ausgegeben ausgeben gekauft kaufen erhalten bekommen verdient investiert eingezahlt ueberwiesen fuer der die das den dem des ein eine einen einem einer und mit im in am an bei von zu zum zur monatlich jeden monat heute gestern morgen tag jeder je anteile anteil stueck euro dollar rechnung neue neuer januar februar maerz april mai juni juli august september oktober november dezember montag dienstag mittwoch donnerstag freitag samstag sonntag diese dieser letzte letzten naechste vor',
            incomeRe: R`\b(erhalten|bekommen|einnahme|einnahmen|gehalt|lohn|verdient|bonus|erstattung|freiberuflich|verkauft|einkommen|gewinn|rente)\b`,
            salaryRe: R`gehalt|lohn`, freelanceRe: R`freiberuf|freelance|projekt`, extraRe: R`extra|bonus|geschenk|verkauf|verkauft|erstattung`,
            recurRe: R`\b(jeden\s+monat|monatlich|wiederkehrend|fix|dauerauftrag)\b`,
            inst: [R`\b(\d{1,3})\s*x\b`, R`\b(\d{1,3})\s*(?:raten|mal|monatsraten|monate)\b`, R`\bin\s+(\d{1,3})\s+raten\b`],
            dueDay: R`\b(?:tag|am)\s+(\d{1,2})\b`, dueRecur: R`\bjede[rnms]?\b`,
            timeRe: [R`\b(letzte[nrms]?|naechste[nrms]?|diese[nrms]?)\s+(woche|monat|jahr|wochenende)\b`, R`\bvor\s+\d+\s+(tagen|wochen|monaten)\b`, R`\b\d{1,2}\.\d{1,2}\.(\d{2,4})?\b`],
            spoken: R`\s*semikolon\s*|\s*strichpunkt\s*`, qtyWords: R`anteile?|stueck|stk`,
            curPre: R`us\$|\$|€|£|chf`, curPost: R`euro|eur|dollar|franken|chf`, thousand: R`tausend|k`,
            qBalance: R`saldo|kontostand|uebrig|rest`, qIncome: R`einnahmen|einkommen|einkuenfte`, qExpense: R`ausgaben|kosten`, qWealth: R`vermoegen|gesamtvermoegen|angesammelt`, qDividends: R`dividenden?|passives einkommen`, qSummary: R`uebersicht|zusammenfassung|alles`,
            fill: 'wie ist steht mein meine meinen der die das des dem im in monat aktuell aktuelle gesamt was welche wie viel zeig mir zeige sehen geschaetzt geschaetzte zeitraum uebersicht zusammenfassung alles saldo kontostand uebrig rest einnahmen einkommen einkuenfte ausgaben kosten vermoegen gesamtvermoegen angesammelt dividende dividenden passives',
            about: R`\b(was (kannst|machst) du|wer bist du|welche funktionen|wie kannst du (mir )?helfen|wofuer bist du|deine funktionen|was (kann|macht) zeze|was kannst du alles)\b`,
            aboutExact: R`^(funktionen|deine funktionen|ihre funktionen|was kannst du)$`,
            talkOk: 'hallo hi hey guten morgen tag abend nacht wie geht es dir ihnen gut danke dankeschoen vielen herzlichen dank fuer die hilfe tschuess tschuss auf wiedersehen bis spaeter bald zeze ze zez ich bin moin servus ciao gehts alles',
            talkGreet: R`\b(hallo|hi|hey|guten morgen|guten tag|guten abend|moin|servus)\b`, talkHow: R`\b(wie geht es dir|wie geht es ihnen|wie gehts|alles gut)\b`,
            talkThanks: R`\b(danke|dankeschoen|vielen dank|herzlichen dank)\b`, talkBye: R`\b(tschuess|tschuss|auf wiedersehen|bis spaeter|bis bald|ciao|gute nacht)\b`,
            aBig: R`\b(groesste[rn]?|hoechste[rn]?|teuerste[rn]?)\b.*\b(ausgabe|kauf|kosten)\b`, aLeft: R`\b(uebrig|noch ausgeben|restbetrag|wie viel (kann|darf) ich noch)\b`,
            aPend: R`\b(ausstehend\w*|offen\w*|faellig\w*|rechnungen|zu bezahlen)\b`, aCompare: R`\b(vergleich\w*|letzten monat|vormonat|versus|vs)\b`,
            aByCat: R`\b(nach kategorie|kategorie\w*)\b`, aSpend: R`\b(ausgab\w*|ausgegeben|wie viel|gesamt|kosten)\b`,
            skipFaq: R`\b(was bedeutet|wie funktioniert|wofuer)\b`,
            howTo: R`^(wie|was|welche[rsmn]?|wo|wann|warum|kann ich|gibt es)\b`,
            howToAnalytics: R`^(wie (kann|mache|funktioniert)|was bedeutet|kann ich|wo|warum)\b`,
            question: R`^(wie|was|welche[rsmn]?|wo|wann|warum|kann ich|gibt es|muss ich)\b`,
            tips: R`\b(tipps?|ratschlag|ratschlaege|vorschlaege|wie spare ich|was kann ich verbessern|wie stehe ich|analys\w+|finanzielle gesundheit)\b`,
            mVerb: R`\b(markier\w*|setz\w*|lass\w*|aender\w*|buch\w*|verbuch\w*)\b`, mPend: R`\b(ausstehend\w*|offen\w*)\b`, mCounted: R`\b(verbucht\w*|gezahlt|bezahlt|erledigt|abgeschlossen)\b`,
            mExtra: 'markiere markieren setze setzen lasse lassen aendere aendern buche buchen verbuche verbuchen als ausstehend offen verbucht gezahlt bezahlt erledigt abgeschlossen bitte status eintrag posten ausgabe einnahme fix fixe fixposten',
            gVerb: R`\b(leg\w*|spar\w*|einzahl\w*|zahl\w*|reservier\w*|zurueckleg\w*|hinzufueg\w*)\b`, gNoun: R`\b(ziel|ziele|sparziel\w*)\b`,
            gExtra: 'lege legen spare sparen einzahlen zahle zahlen reserviere reservieren zurueckleg hinzufuegen ziel ziele sparziel in das dem den euro bitte',
            lLast: R`\bletzte[nrms]?\b`, lDel: R`\b(loesch\w*|entfern\w*)\b`, lCorr: R`\b(korrigier\w*|aender\w*|bearbeit\w*|anpass\w*)\b`,
            asNoun: R`\b(wertpapier\w*|anlage|fonds|aktie|asset)\b`, asVerb: R`\b(registrier\w*|erfass\w*|anleg\w*|hinzufueg\w*|neu\w*)\b`,
            yes: R`^(ja|j|klar|ok|okay|bestaetigt|mach das)$`, no: R`^(nein|n|abbrechen|lass es|lass)$`,
            clearVerb: R`loesch\w*|leer\w*|zuruecksetz\w*`, clearNoun: R`unterhaltung|chat|verlauf|gespraech`,
            undo: R`^(rueckgaengig|rueckgaengig machen|letzte eingabe rueckgaengig|zurueck)$`,
            faqSyn: { verstecke: 'ausblenden blende verbergen', verstecken: 'ausblenden blende verbergen', verberge: 'ausblenden blende verbergen', verbergen: 'ausblenden blende verbergen', sichern: 'backup exportieren', sicherung: 'backup', installiere: 'startbildschirm hinzufuegen', installieren: 'startbildschirm hinzufuegen', installation: 'startbildschirm hinzufuegen' },
            faqStop: 'mache machen mach habe haben mir wie was welche wo wann warum kann ich die der das und ist nicht mit ein eine fuer den dem von zu im am auf mein meine nutzen benutzen funktioniert bedeutet zeze',
            catSyn: { 'Alimenta\u00e7\u00e3o': 'essen lebensmittel supermarkt restaurant', 'Transporte': 'uber benzin sprit bus taxi transport', 'Sa\u00fade': 'medizin apotheke arzt gesundheit', 'Moradia': 'miete wohnung nebenkosten', 'Lazer': 'kino freizeit unterhaltung' }
        }
    };

    // ======================================================= ESPAÑOL
    P['es'] = {
        ui: {
            name: 'Zezé', sub: 'Asistente de Zelô', open: 'Abrir chat con Zezé', close: 'Cerrar chat',
            ph: 'Escribe tu mensaje', send: 'Enviar', mic: 'Hablar', listening: 'Escuchando… puedes hablar',
            noMic: 'Tu navegador no permite usar el micrófono aquí. Puedes escribir el mensaje.',
            micDenied: 'No pude acceder al micrófono. Permítelo en el navegador o escribe el mensaje.',
            noSpeech: 'No escuché nada. Toca el micrófono e inténtalo de nuevo.',
            micNet: 'El reconocimiento de voz necesita conexión en este navegador. Prueba escribiendo.',
            saved: 'Registrado en {m}:', expense: 'Gasto', income: 'Ingreso', cotas: 'Cuotas', times: 'x de', total: 'total', fixed: 'fijo cada mes', day: 'día',
            undo: 'Deshacer último envío', undone: 'Listo, deshice el último envío.', noUndo: 'No hay envío reciente para deshacer.',
            needAmount: 'No encontré el valor en: "{s}". Indica el valor y envíalo de nuevo.',
            needPrice: 'Para {t}, indica el precio de la cuota y envíalo de nuevo.',
            nothing: 'No puedo responder a eso en este momento.',
            balance: 'Saldo de {m}: {v}', inc: 'Ingresos de {m}: {v}', exp: 'Gastos de {m}: {v}', wealth: 'Patrimonio acumulado hasta {m}: {v}',
            div: 'Dividendos estimados en {m}: {v}', divYear: 'Proyección a 12 meses: {v}', defExp: 'Gasto', defInc: 'Ingreso',
            typing: 'Zezé está pensando…',
            about: ['Soy Zezé, el asistente de Zelô. Puedo ayudarte con:', '• Registrar gastos, ingresos e inversiones por texto o voz, con varios elementos separados por punto y coma, compras en cuotas o recurrentes y compra de cuotas de activos (nombre, precio y cantidad).', '• Resúmenes y análisis: saldo, ingresos, gastos, patrimonio, dividendos, gastos por categoría, mayor gasto, comparación con el mes anterior, cuánto aún puedes gastar y qué está pendiente.', '• Marcar un fijo como contabilizado o pendiente, guardar valores en metas, registrar activos y borrar o corregir el último movimiento.', '• Deshacer el último envío hecho aquí.', '• Dar consejos según tus datos y avisar de las cuentas fijas por vencer.', '• Responder dudas sobre el uso de la app, según la pestaña Ayuda.', '• Entender lo que dices por el micrófono y guardar el historial de la conversación en este dispositivo (para borrarlo, di "borrar conversación").'],
            hi: '¡Hola, {p}!', fine: '¡Todo muy bien, gracias por preguntar!', help: '¿Cómo puedo ayudarte hoy?', thanks: '¡De nada! Si necesitas algo más, solo dímelo.', bye: '¡Hasta luego! Aquí estaré cuando me necesites.',
            greet: '¡Hola, {p}! ¿Cómo puedo ayudarte hoy?', p0: 'buenos días', p1: 'buenas tardes', p2: 'buenas noches',
            stCounted: 'Contabilizada', stPending: 'Pendiente', noPrev: 'No hay un mes anterior para comparar.',
            catHdr: 'Gastos por categoría en {m}:', catLine: '{c}: {v} ({p}%)', catOne: 'En {m} gastaste {v} en {c} ({p}% de los gastos, {n} movimiento(s)).', catNone: 'No hay gastos en {c} en {m}.', catPrev: 'Mes anterior: {v} ({d}).', noExp: 'No hay gastos contabilizados en {m}.',
            big: 'Mayor gasto de {m}: {t} · {v} ({c}).', cmpExp: 'Gastos: {v}. Mes anterior: {p} ({d}).', cmpInc: 'Ingresos: {v}. Mes anterior: {p} ({d}).', cmpBal: 'Saldo: {v}. Mes anterior: {p} ({d}).',
            left: 'Te sobra este mes: {v}.', leftPend: 'Aún hay {v} en gastos pendientes.', leftCan: 'Después de ellos, todavía puedes gastar {v}.', leftNeg: 'Con los pendientes, el mes queda en negativo por {v}.', leftFree: 'Sin gastos pendientes. Todavía puedes gastar hasta {v}.', leftNone: 'No hay margen para nuevos gastos este mes.',
            pendHdr: 'Pendientes en {m}:', pendNone: 'Nada pendiente en {m}.', dayN: 'día {n}',
            tipHdr: 'Consejos para {m}:', tipNone: 'Aún no hay datos suficientes. Registra tus ingresos y gastos y armaré consejos para ti.',
            tipNoInc: 'Aún no registraste ingresos en {m}; sin ellos el saldo queda incompleto.', tipNeg: 'Tus gastos superaron los ingresos en {v}. Revisa los mayores, empezando por {c}.', tipLow: 'Solo sobró el {p}% de los ingresos. Una referencia común es ahorrar al menos el 10%.', tipGood: 'Ahorraste el {p}% de los ingresos. Vale destinar una parte a una meta o a cuotas.',
            tipTop: '{c} concentra el {p}% de tus gastos. Es la categoría con más margen para ahorrar.', tipFixed: 'Los gastos fijos son el {p}% del total, lo que deja poco margen para recortar.', tipReserve: 'Tu patrimonio cubre cerca de {n} mes(es) de gastos. La referencia para el fondo de emergencia es de 3 a 6 meses.', tipDiv: 'Tus dividendos estimados cubren el {p}% de los gastos del mes.', tipPend: 'Hay {n} elemento(s) pendiente(s), por {v}, aún fuera de los totales.',
            markOk: 'Listo: {t} ahora está {s} en {m}.', markSame: '{t} ya está {s}.', markNone: 'No encontré ese movimiento en {m}. Dime su nombre.', markMany: 'Encontré más de uno: {l}. Dime cuál.',
            goalOk: 'Guardé {v} en la meta {g}. Ahora son {r} de {tt} ({p}%).', goalNone: 'No encontré esa meta. Tus metas: {l}.', goalEmpty: 'Aún no tienes metas registradas.', goalAmount: '¿Cuánto quieres guardar en la meta {g}?',
            delAsk: '¿Borrar {t} ({v})? Responde sí o no.', delAskGroup: '¿Borrar {t} y sus {n} cuotas? Responde sí o no.', delOk: 'Borré {t}.', delNo: 'Está bien, mantuve el movimiento.', delNone: 'No hay movimientos para borrar.',
            corrOk: 'Corregí {t}: ahora {v}.', corrGroup: 'Corregí {t}: total de {v} en {n} cuotas de {p}.', corrCat: 'Cambié la categoría de {t} a {c}.', corrNone: 'Dime el nuevo valor o la nueva categoría del último movimiento.',
            assetOk: 'Registré {a} con dividendo de {v} por cuota. Para añadir cuotas, solo escribe la compra aquí.', assetExists: 'El activo {a} ya está registrado.', assetNeed: 'Indica el código del activo (termina en 11) y el dividendo por cuota.', assetDiv: '¿Cuál es el dividendo por cuota de {a}?',
            cleared: 'Conversación borrada de este dispositivo.', noticeHdr: 'Atención a las cuentas por vencer:', today: 'hoy', tomorrow: 'mañana', inDays: 'en {k} días'
        },
        lex: {
            stop: 'pague pagado pagar gaste gastar gastado compre comprar comprado recibi recibido ganado ingrese invertir deposite transferi de del la el los las un una unos unas en con para por al y que mi mis cada mas dolares euros hoy ayer manana dia semana mes ano mensual mensualmente fijo fija fue cuotas cuota veces enero febrero marzo abril mayo junio julio agosto septiembre octubre noviembre diciembre lunes martes miercoles jueves viernes sabado domingo esta este pasado pasada proximo proxima unidades unidad acciones',
            incomeRe: R`\b(recibi|recibido|recibio|recibir|ingreso|ingresos|salario|sueldo|gane|ganado|nomina|bonus|reembolso|freelance|vendi|renta|ganancia)\b`,
            salaryRe: R`salario|sueldo|nomina`, freelanceRe: R`freelance|proyecto|autonomo`, extraRe: R`extra|bonus|regalo|venta|vendi|reembolso`,
            recurRe: R`\b(cada\s+mes|todos\s+los\s+meses|mensual|mensualmente|recurrente|fij[oa])\b`,
            inst: [R`\b(\d{1,3})\s*x\b`, R`\b(\d{1,3})\s*(?:cuotas?|veces|plazos|pagos)\b`, R`\ben\s+(\d{1,3})\s+cuotas?\b`],
            dueDay: R`\bdia\s+(\d{1,2})\b`, dueRecur: R`\b(tod[oa]s?|cada)\b`,
            timeRe: [R`\b(la\s+)?(semana|mes|ano)\s+(pasad[oa]|que\s+viene|proxim[oa])\b`, R`\b(esta|proxim[oa]|ultim[oa])\s+(semana|mes|ano)\b`, R`\bfin\s+de\s+semana\b`, R`\b\d{1,2}/\d{1,2}(/\d{2,4})?\b`],
            spoken: R`\s*punto y coma\s*`, qtyWords: R`cuotas?|participaciones|unidades?|acciones?`,
            curPre: R`us\$|\$|€|£`, curPost: R`euros?|dolares?|pesos?|reales?`, thousand: R`mil|k`,
            qBalance: R`saldo|balance|sobra|sobro`, qIncome: R`ingresos?|entradas`, qExpense: R`gastos?|egresos|salidas`, qWealth: R`patrimonio|acumulado`, qDividends: R`dividendos?|ingresos pasivos`, qSummary: R`resumen|general|todo`,
            fill: 'como va esta anda quedo tengo tiene hoy ahora quiero saber sobre mi mis del de la el los las mes actual total cual cuales cuanto cuanta y valor valores ver mostrar muestra me estimado estimados estimada activo periodo resumen general todo saldo balance sobra sobro ingreso ingresos entradas gasto gastos egresos salidas patrimonio acumulado dividendo dividendos pasivos',
            about: R`\b(que (puedes|haces|sabes hacer)|quien eres|cuales son tus funciones|como puedes ayudarme|para que sirves|que es zeze|que puede hacer zeze|tus funciones)\b`,
            aboutExact: R`^(funciones|tus funciones|que puedes hacer)$`,
            talkOk: 'hola buenos dias buenas tardes noches como estas esta tal que gracias muchas muchisimas por la ayuda adios hasta luego pronto manana chao zeze ze zez a el mi amigo amiga todo bien nos vemos',
            talkGreet: R`\b(hola|buenos dias|buenas tardes|buenas noches|buenas|que tal)\b`, talkHow: R`\b(como estas|como esta|que tal estas|todo bien)\b`,
            talkThanks: R`\b(gracias|muchas gracias|te agradezco)\b`, talkBye: R`\b(adios|hasta luego|hasta pronto|chao|nos vemos|hasta manana)\b`,
            aBig: R`\b(mayor|mas alto|mas caro)\b.*\b(gasto|compra)\b`, aLeft: R`\b(sobra|sobro|puedo gastar|todavia puedo|cuanto (me )?queda|queda)\b`,
            aPend: R`\b(pendient\w*|vencimiento\w*|vencer|por pagar|facturas)\b`, aCompare: R`\b(compar\w*|mes (pasado|anterior)|ultimo mes|versus|vs)\b`,
            aByCat: R`\b(por categoria|categorias?)\b`, aSpend: R`\b(gast\w*|cuanto|total)\b`,
            skipFaq: R`\b(que es|que significa|como funciona|para que sirve)\b`,
            howTo: R`^(como|que|cual|cuales|donde|cuando|por que|porque|puedo|existe|hay)\b`,
            howToAnalytics: R`^(como (marcar|hacer|puedo|crear|agregar|registrar|borrar|corregir|editar|usar)|que es|que significa|puedo|donde|por que|porque)\b`,
            question: R`^(como|que|cual|cuales|donde|cuando|por que|porque|puedo|existe|hay|necesito)\b`,
            tips: R`\b(consejos?|sugerencias?|como ahorrar|que puedo mejorar|como voy|analiz\w+|salud financiera)\b`,
            mVerb: R`\b(marc\w+|dej\w+|pon\w+|cambi\w+|contabiliz\w*|conclu\w+|salda\w*)\b`, mPend: R`\bpendient\w*`, mCounted: R`\b(contabilizad\w*|pagad[ao]|saldad[ao]|concluid\w*)\b`,
            mExtra: 'marcar marca marque dejar deja pon poner cambiar cambia contabilizar contabiliza contabilizada contabilizado pendiente pendientes concluir concluye concluida saldar salda pagada pagado como estado elemento movimiento gasto ingreso fijo fija cuenta por favor',
            gVerb: R`\b(guard\w+|pon\w+|agreg\w+|aport\w+|reserv\w+|deposit\w+|separ\w+)\b`, gNoun: R`\b(meta|metas|objetivo|objetivos)\b`,
            gExtra: 'guardar guarda guarde poner pon agregar agrega aportar aporta reservar reserva depositar deposita separar separa meta metas objetivo objetivos valor euros pesos en la el por favor',
            lLast: R`\bultim[oa]\b`, lDel: R`\b(borr\w+|elimin\w+|quit\w+)\b`, lCorr: R`\b(corr[ei]g\w+|cambi\w+|edit\w+|ajust\w+|modific\w+)\b`,
            asNoun: R`\b(activo|valor|fondo)\b`, asVerb: R`\b(registr\w+|agreg\w+|cre\w+|anad\w+|nuevo|nueva)\b`,
            yes: R`^(si|s|claro|ok|confirmo|dale)$`, no: R`^(no|n|cancela|cancelar|deja)$`,
            clearVerb: R`borr\w+|limpi\w+|elimin\w+`, clearNoun: R`conversacion|chat|historial`,
            undo: R`^(deshacer|deshacer (el )?ultimo (envio|registro)|volver|revertir)$`,
            faqSyn: { copia: 'respaldo backup', seguridad: 'respaldo backup', esconder: 'ocultar', movil: 'navegador', celular: 'navegador' },
            faqStop: 'como que cual donde cuando porque puedo puede hacer hago haces hace creo creas crea esta tiene para con los las una por del al mi uso usar funciona significa zeze',
            catSyn: { 'Alimenta\u00e7\u00e3o': 'comida supermercado mercado restaurante', 'Transporte': 'uber gasolina combustible autobus taxi transporte', 'Sa\u00fade': 'medicina farmacia medico salud', 'Moradia': 'alquiler vivienda casa comunidad', 'Lazer': 'cine ocio diversion' }
        }
    };
})();


;

/* Zelô: assistente local (Zezé). Roda só no navegador, sem servidor e sem camada que bloqueie toques ou rolagem.
 * Nada aqui depende de um idioma específico: textos e vocabulário vêm de assistant-lang.js, um pacote por idioma.
 * Se o idioma escolhido não tiver pacote completo, o assistente se desliga em vez de falar outro idioma. */
(function () {
    'use strict';
    var A = null;
    var PACKS = window.ZeloAssistantLang || {};
    // Foto de perfil do Zezé (assistant-avatar.js). Se o arquivo faltar, usa um desenho simples no lugar.
    var AVATAR_FALLBACK = '<svg viewBox="0 0 64 64" aria-hidden="true" focusable="false"><circle cx="32" cy="32" r="32" fill="#6d28d9"/><path d="M32 17c0-6-4-10-10-10 0 6 4 10 10 10z" fill="#34d399"/><path d="M32 17c0-6 4-10 10-10 0 6-4 10-10 10z" fill="#c4b5fd"/><rect x="13" y="20" width="38" height="31" rx="15.5" fill="#f3e8ff"/><circle cx="24.5" cy="34" r="3.3" fill="#3b1c71"/><circle cx="39.5" cy="34" r="3.3" fill="#3b1c71"/><path d="M26 42c3 3.2 9 3.2 12 0" fill="none" stroke="#3b1c71" stroke-width="2.4" stroke-linecap="round"/></svg>';
    function avatarHtml() { return window.ZEZE_AVATAR ? '<img class="zla-avimg" src="' + window.ZEZE_AVATAR + '" alt="" draggable="false">' : AVATAR_FALLBACK; }

    // ---------- configuração do idioma atual (compilada uma vez por idioma) ----------
    var cache = {};
    function setOf(str) { var o = {}; String(str).split(' ').forEach(function (w) { if (w) o[w] = 1; }); return o; }
    function rx(src, flags) { return new RegExp(src, flags || ''); }
    function compile(lang) {
        var p = PACKS[lang];
        if (!p) return null;
        var L = p.lex, c = { lang: lang, ui: p.ui, L: L };
        c.stop = setOf(L.stop); c.fill = setOf(L.fill); c.talkOk = setOf(L.talkOk); c.faqStop = setOf(L.faqStop);
        c.mExtra = setOf(L.mExtra); c.gExtra = setOf(L.gExtra);
        ['incomeRe', 'salaryRe', 'freelanceRe', 'extraRe', 'recurRe', 'dueDay', 'dueRecur', 'about', 'aboutExact', 'talkGreet', 'talkHow', 'talkThanks', 'talkBye',
            'aBig', 'aLeft', 'aPend', 'aCompare', 'aByCat', 'aSpend', 'skipFaq', 'howTo', 'howToAnalytics', 'question', 'tips', 'mVerb', 'mPend', 'mCounted',
            'gVerb', 'gNoun', 'lLast', 'lDel', 'lCorr', 'asNoun', 'asVerb', 'yes', 'no', 'undo'].forEach(function (k) { c[k] = rx(L[k]); });
        c.clear = rx('\\b(?:' + L.clearVerb + ')\\b.*\\b(?:' + L.clearNoun + ')\\b|\\b(?:' + L.clearNoun + ')\\b.*\\b(?:' + L.clearVerb + ')\\b');
        c.inst = L.inst.map(function (s) { return rx(s); });
        c.instG = L.inst.map(function (s) { return rx(s, 'g'); });
        c.timeG = L.timeRe.map(function (s) { return rx(s, 'g'); });
        c.recurG = rx(L.recurRe, 'g'); c.dueDayG = rx(L.dueDay, 'g'); c.spoken = rx(L.spoken, 'gi'); c.curPreG = rx(L.curPre, 'g');
        c.qty = rx('(\\d[\\d.,]*)\\s*(?:' + L.qtyWords + ')');
        c.numSrc = '(?:(' + L.curPre + ')\\s*)?(\\d[\\d.,]*)(\\s*(?:' + L.thousand + ')\\b)?(\\s*(?:' + L.curPost + ')\\b)?';
        ['qBalance', 'qIncome', 'qExpense', 'qWealth', 'qDividends', 'qSummary'].forEach(function (k) { c[k] = rx('\\b(?:' + L[k] + ')\\b'); });
        c.catSyn = {};
        Object.keys(L.catSyn).forEach(function (k) { c.catSyn[k] = rx('\\b(' + L.catSyn[k].split(' ').join('|') + ')\\b'); });
        return c;
    }
    function C() {
        var lang = A.lang();
        if (!(lang in cache)) { try { cache[lang] = compile(lang); } catch (e) { cache[lang] = null; if (window.console) console.error('[assistente] pacote de idioma inválido:', lang, e); } }
        return cache[lang];
    }
    function T(k, vars) {
        var c = C(), s = c && c.ui ? c.ui[k] : undefined;
        if (s === undefined) { if (window.console) console.warn('[assistente] texto sem tradução em ' + A.lang() + ': ' + k); return ''; }
        if (typeof s !== 'string') return s;
        if (vars) Object.keys(vars).forEach(function (n) { s = s.split('{' + n + '}').join(vars[n]); });
        return s;
    }

    // ---------- utilidades de texto ----------
    function norm(s) { return String(s == null ? '' : s).toLowerCase().replace(/\u00e4/g, 'ae').replace(/\u00f6/g, 'oe').replace(/\u00fc/g, 'ue').replace(/\u00df/g, 'ss').normalize('NFD').replace(/[\u0300-\u036f]/g, ''); }
    function expandTickers(text) {
        var inv = A.state().investments;
        return String(text).replace(/[A-Za-z0-9]+/g, function (w) { var full = window.zeloTicker(w, inv); return full === w.toUpperCase() ? w : full; });
    }
    var TICKER_RE = /\b([A-Za-z]{4}11[A-Za-z]?)\b/;
    function greeting(hour) {
        var h = hour == null ? new Date().getHours() : hour;
        return T('greet', { p: T(h >= 5 && h < 12 ? 'p0' : h >= 12 && h < 18 ? 'p1' : 'p2') });
    }

    // número no formato do idioma: separador decimal e de milhar vêm do app
    function parseNum(raw) {
        var f = A.numFormat(), s = String(raw).replace(/[.,]+$/, ''), cd = (s.match(/,/g) || []).length, dd = (s.match(/\./g) || []).length;
        if (cd && dd) {
            var last = Math.max(s.lastIndexOf(','), s.lastIndexOf('.')), dec = s.charAt(last);
            s = s.replace(dec === ',' ? /\./g : /,/g, '').replace(dec, '.');
        } else if (cd + dd > 1) s = s.replace(/[.,]/g, '');
        else if (cd + dd === 1) {
            var sep = cd ? ',' : '.', after = s.length - s.indexOf(sep) - 1;
            if (after === 3 && sep === f.thou) s = s.replace(sep, ''); else s = s.replace(sep, '.');
        }
        var v = parseFloat(s);
        return isNaN(v) ? NaN : v;
    }
    function numbersIn(str) {
        var c = C(), out = [], re = new RegExp(c.numSrc, 'gi'), m;
        while ((m = re.exec(str))) {
            var v = parseNum(m[2]);
            if (isNaN(v)) continue;
            if (m[3]) v = v * 1000;
            out.push({ v: v, marked: !!(m[1] || m[4]), decimals: /[.,]\d{1,2}$/.test(m[2]) && !/^\d{1,3}([.,]\d{3})+$/.test(m[2]), idx: m.index, len: m[0].length });
        }
        return out;
    }
    function wordsOf(text, extra) {
        var c = C(), out = [];
        norm(text).split(/[^a-z0-9]+/).forEach(function (w) { if (w.length >= 3 && !/\d/.test(w) && !c.stop[w] && !(extra && extra[w])) out.push(w); });
        return out;
    }

    function cleanTitle(raw, fallback) {
        var c = C(), n = norm(raw), i;
        c.instG.forEach(function (r) { n = n.replace(r, ' '); });
        n = n.replace(c.recurG, ' ');
        c.timeG.forEach(function (r) { n = n.replace(r, ' '); });
        n = n.replace(c.dueDayG, ' ').replace(c.curPreG, ' ');
        var words = n.split(/[^a-z0-9$]+/), keep = [];
        for (i = 0; i < words.length; i++) { var w = words[i]; if (!w || /\d/.test(w) || c.stop[w] || w === '$') continue; keep.push(w); }
        var orig = String(raw).split(/\s+/), picked = [];
        for (var k = 0; k < keep.length; k++) {
            for (var j = 0; j < orig.length; j++) {
                if (norm(orig[j]).replace(/[^a-z0-9]/g, '') === keep[k]) { picked.push(orig[j].replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, '')); orig.splice(j, 1); break; }
            }
        }
        var title = (picked.length ? picked : keep).join(' ').trim().slice(0, 60);
        if (!title) return fallback;
        return title.charAt(0).toUpperCase() + title.slice(1);
    }

    // ---------- interpretação de lançamentos ----------
    function findTicker(text) {
        var m = text.match(TICKER_RE);
        if (m) return m[1].toUpperCase();
        var inv = A.state().investments, low = norm(text).split(/[^a-z0-9]+/);
        for (var i = 0; i < inv.length; i++) { if (low.indexOf(norm(inv[i].name)) > -1) return inv[i].name; }
        return null;
    }
    function parseInvest(seg, ticker) {
        var c = C(), rest = seg.replace(new RegExp(ticker, 'i'), ' '), qty = null, m;
        if ((m = rest.match(new RegExp(c.qty.source, 'i')))) { qty = parseNum(m[1]); rest = rest.replace(m[0], ' '); }
        else if ((m = seg.match(new RegExp('(\\d[\\d.,]*)\\s+(?=' + ticker + ')', 'i')))) { qty = parseNum(m[1]); rest = rest.replace(m[1], ' '); }
        var nums = numbersIn(rest).filter(function (x) { return x.v > 0; }), price = null;
        if (qty != null) { if (nums.length) price = nums[0].v; }
        else if (nums.length >= 2) { price = nums[0].v; qty = nums[1].v; }
        else if (nums.length === 1) { price = nums[0].v; qty = 1; }
        if (!price || !qty || isNaN(qty) || qty <= 0) return { error: T('needPrice', { t: ticker }) };
        return { kind: 'invest', ticker: ticker, qty: qty, price: price, total: Number((price * qty).toFixed(2)) };
    }
    function parseSegment(seg) {
        var c = C();
        seg = seg.trim();
        if (!seg) return null;
        seg = expandTickers(seg);
        var card = cardIn(seg); seg = card.text;
        var low = norm(seg), ticker = findTicker(seg);
        if (ticker && !c.incomeRe.test(low)) return parseInvest(seg, ticker);
        var installments = 1, m, i;
        for (i = 0; i < c.inst.length && installments === 1; i++) { if ((m = low.match(c.inst[i]))) installments = Math.min(120, Math.max(1, parseInt(m[1], 10) || 1)); }
        var recurring = c.recurRe.test(low), dueDay = null;
        if ((m = low.match(c.dueDay))) { var d = parseInt(m[1], 10); if (d >= 1 && d <= 31) { dueDay = d; recurring = recurring || c.dueRecur.test(low); } }
        var forAmount = norm(seg);
        c.instG.forEach(function (r) { forAmount = forAmount.replace(r, ' '); });
        forAmount = forAmount.replace(c.dueDayG, ' ');
        c.timeG.forEach(function (r) { forAmount = forAmount.replace(r, ' '); });
        var nums = numbersIn(forAmount).filter(function (x) { return x.v > 0; });
        if (!nums.length) return { error: T('needAmount', { s: seg }) };
        var pick = nums.filter(function (x) { return x.marked; })[0] || nums.filter(function (x) { return x.decimals; })[0] || nums[nums.length - 1];
        var isIncome = c.incomeRe.test(low) || /^\s*\+/.test(seg);
        var title = cleanTitle(seg, isIncome ? T('defInc') : T('defExp')), cat;
        if (isIncome) cat = c.salaryRe.test(low) ? 'Sal\u00e1rio' : c.freelanceRe.test(low) ? 'Freelance' : c.extraRe.test(low) ? 'Extra' : 'Outros';
        else cat = A.detect(title);
        return { kind: isIncome ? 'income' : 'expense', credit: card.credit && !isIncome, card: card.card, title: title, amount: Number(pick.v.toFixed(2)), cat: cat, installments: isIncome ? 1 : installments, recurring: recurring && installments === 1, dueDay: dueDay };
    }
    function esc(x) { return x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }
    function cardIn(seg) {
        var found = null, text = String(seg);
        (A.state().cards || []).forEach(function (k) {
            var re = new RegExp('(^|\\s)((no|na|com|on|with|en|con|mit)\\s+)?' + esc(k.name) + '(?=\\s|[.,;!]|$)', 'i');
            if (!found && re.test(text)) { found = k; text = text.replace(re, ' '); }
        });
        var word = /(^|\s)((no|na|em|com|on|with|en|con|mit|de)\s+)?((meu|my|mi)\s+)?(cart[aã]o(\s+de\s+cr[eé]dito)?|cr[eé]dito|credit\s*card|card|credit|tarjeta(\s+de\s+cr[eé]dito)?|kreditkarte|karte)(?=\s|[.,;!]|$)/i;
        var has = word.test(text);
        return { credit: !!found || has, card: found, text: text.replace(word, ' ') };
    }
    var pendingCard = null;
    var CARD_MSG = {
        'pt-BR': { ask: 'Em qual cartão? {l}', none: 'Cadastre um cartão primeiro, no menu ⋮ em Cartões de crédito. Nada foi lançado.', cancel: 'Certo, não lancei.' },
        en: { ask: 'Which card? {l}', none: 'Add a card first (⋮ menu, Credit cards). Nothing was recorded.', cancel: 'OK, nothing recorded.' },
        es: { ask: '¿En qué tarjeta? {l}', none: 'Primero registra una tarjeta (menú ⋮, Tarjetas de crédito). No se registró nada.', cancel: 'Vale, no registré nada.' },
        de: { ask: 'Welche Karte? {l}', none: 'Bitte zuerst eine Karte anlegen (Menü ⋮, Kreditkarten). Nichts wurde gebucht.', cancel: 'OK, nichts gebucht.' }
    };
    function cardMsg() { return CARD_MSG[A.lang()] || CARD_MSG['pt-BR']; }
    function commit(r) {
        var lines = apply(r.items);
        botSay([T('saved', { m: A.monthLabel(A.state().currentMonth) })].concat(lines).concat(r.errors), true);
    }
    function record(r) {
        var cards = A.state().cards || [], open = r.items.filter(function (i) { return i.credit && !i.card; });
        if (open.length && !cards.length) { botSay(cardMsg().none); return; }
        if (open.length && cards.length > 1) {
            pendingCard = r;
            botSay(cardMsg().ask.replace('{l}', cards.map(function (k, i) { return (i + 1) + ') ' + k.name; }).join(' · ')));
            return;
        }
        open.forEach(function (i) { i.card = cards[0]; });
        commit(r);
    }
    function cardAnswer(text) {
        if (!pendingCard) return false;
        var r = pendingCard, cards = A.state().cards || [], n = norm(text).trim();
        pendingCard = null;
        if (C().no.test(n) || /^cancel/.test(n)) { botSay(cardMsg().cancel); return true; }
        var pick = /^\d+$/.test(n) ? cards[+n - 1] : cards.filter(function (k) { return n.indexOf(norm(k.name)) > -1; }).sort(function (a, b) { return b.name.length - a.name.length; })[0];
        if (!pick) return false;
        r.items.forEach(function (i) { if (i.credit && !i.card) i.card = pick; });
        commit(r);
        return true;
    }
    function newHelp(text) {
        var n = norm(text), lg = A.lang(), k = /fatura|statement|extracto|abrechnung|\.csv|xlsx|import/.test(n) ? 0 : /gorjeta|ko-?fi|\bpix\b|donat|propina|trinkgeld/.test(n) ? 2 : /cartao|credito|credit|\bcard|tarjeta|karte/.test(n) ? 1 : -1;
        if (k < 0) return null;
        var H = {
            'pt-BR': ['Para importar a fatura, use “Importar fatura” acima da lista de despesas, escolha o arquivo .csv ou .xlsx, confira cartão, mês e categorias e confirme. Parcelas como 2/10 já criam as próximas.', 'Para lançar no cartão, escreva por exemplo “mercado 50 no cartão” ou use o nome do cartão. Com mais de um cartão, eu pergunto qual. Cadastre cartões no menu ⋮.', 'Em Gorjetas, no menu ⋮, há os botões Ko-fi e Pix (QR code e cópia do código).'],
            en: ['Use “Import statement” above the expense list, pick a .csv or .xlsx file, check card, month and categories, then confirm. Installments like 2/10 create the next ones.', 'Write, for example, “groceries 50 on card” or use the card name. With several cards I ask which one. Add cards in the ⋮ menu.', 'Tips, in the ⋮ menu, has Ko-fi and Pix buttons (QR code and copy code).'],
            es: ['Usa “Importar extracto” sobre la lista de gastos, elige un .csv o .xlsx, revisa tarjeta, mes y categorías y confirma. Cuotas como 2/10 crean las siguientes.', 'Escribe, por ejemplo, “mercado 50 en tarjeta” o el nombre de la tarjeta. Si hay varias, pregunto cuál. Regístralas en el menú ⋮.', 'En Propinas, en el menú ⋮, están los botones Ko-fi y Pix (código QR y copiar).'],
            de: ['Nutze „Abrechnung importieren“ über der Ausgabenliste, wähle eine .csv- oder .xlsx-Datei, prüfe Karte, Monat und Kategorien und bestätige. Raten wie 2/10 legen die folgenden an.', 'Schreibe z. B. „Einkauf 50 Karte“ oder den Kartennamen. Bei mehreren Karten frage ich nach. Karten legst du im Menü ⋮ an.', 'Unter Trinkgeld im Menü ⋮ gibt es Ko-fi und Pix (QR-Code und Code kopieren).']
        };
        return (H[lg] || H['pt-BR'])[k];
    }
    function parseMessage(text) {
        var clean = String(text).replace(C().spoken, '; '), parts = clean.split(/;|\n/), items = [], errors = [];
        parts.forEach(function (p) { var r = parseSegment(p); if (!r) return; if (r.error) errors.push(r.error); else items.push(r); });
        return { items: items, errors: errors };
    }

    // ---------- gravação e desfazer ----------
    var undoFn = null;
    function setUndo(fn) { undoFn = fn; }
    function undoLast() { if (!undoFn) return false; var f = undoFn; undoFn = null; f(); return true; }
    function txBase(type, desc, amount, cat, month) {
        return { id: A.uid('tx'), type: type, description: desc, amount: amount, category: cat, month: month, date: A.entryDate(), payment: 'cash', cardId: null, cardName: '', recurring: false, installmentGroupId: null, installmentIndex: null, totalInstallments: null, excludedMonths: [] };
    }
    function recurTail(it) { return it.recurring ? ' \u00b7 ' + T('fixed') + (it.dueDay ? ', ' + T('day') + ' ' + it.dueDay : '') : ''; }
    function onCard(tx, card, offset) {
        if (!card) return tx;
        tx.payment = 'credit'; tx.cardId = card.id; tx.cardName = card.name;
        tx.month = A.addMonths(A.place(tx.date, 'credit', card), offset || 0);
        return tx;
    }
    function apply(items) {
        var S = A.state(), month = S.currentMonth, ids = [], snaps = [], lines = [];
        items.forEach(function (it) {
            if (it.kind === 'invest') {
                var before = null;
                for (var i = 0; i < S.investments.length; i++) { if (S.investments[i].name === it.ticker) before = JSON.parse(JSON.stringify(S.investments[i])); }
                snaps.push({ name: it.ticker, before: before });
                A.buy(it.ticker, 0, it.qty, null);
                var tx = txBase('expense', it.ticker + ' (' + A.qty(it.qty) + 'x ' + A.money(it.price) + ')', it.total, 'Investimentos', month);
                S.transactions.unshift(tx); ids.push(tx.id);
                lines.push(T('cotas') + ' \u00b7 ' + it.ticker + ' \u00b7 ' + A.qty(it.qty) + ' \u00d7 ' + A.money(it.price) + ' = ' + A.money(it.total));
            } else if (it.kind === 'income') {
                var inc = txBase('income', it.title, it.amount, it.cat, month);
                inc.recurring = it.recurring; inc.dueDay = it.recurring ? it.dueDay : null;
                S.transactions.unshift(inc); ids.push(inc.id);
                lines.push(T('income') + ' \u00b7 ' + it.title + ' \u00b7 ' + A.money(it.amount) + recurTail(it));
            } else if (it.installments > 1) {
                var grp = A.uid('grp'), per = Number((it.amount / it.installments).toFixed(2));
                for (var p = 0; p < it.installments; p++) {
                    var px = txBase('expense', it.title, per, it.cat, A.addMonths(month, p));
                    px.installmentGroupId = grp; px.installmentIndex = p + 1; px.totalInstallments = it.installments;
                    onCard(px, it.card, p);
                    S.transactions.unshift(px); ids.push(px.id);
                }
                lines.push(T('expense') + ' \u00b7 ' + it.title + ' \u00b7 ' + it.installments + T('times') + ' ' + A.money(per) + ' (' + T('total') + ' ' + A.money(it.amount) + ')');
            } else {
                var ex = txBase('expense', it.title, it.amount, it.cat, month);
                ex.recurring = it.recurring; ex.dueDay = it.recurring ? it.dueDay : null;
                onCard(ex, it.card, 0);
                S.transactions.unshift(ex); ids.push(ex.id);
                lines.push(T('expense') + ' \u00b7 ' + it.title + ' \u00b7 ' + A.money(it.amount) + ' \u00b7 ' + A.catLabel(it.cat) + (it.card ? ' \u00b7 ' + it.card.name : '') + recurTail(it));
            }
        });
        A.save(); A.render();
        setUndo(function () {
            var set = {};
            ids.forEach(function (id) { set[id] = 1; });
            S.transactions = S.transactions.filter(function (x) { return !set[x.id]; });
            for (var i = snaps.length - 1; i >= 0; i--) {
                var sn = snaps[i], idx = -1;
                for (var k = 0; k < S.investments.length; k++) { if (S.investments[k].name === sn.name) idx = k; }
                if (idx > -1) { if (sn.before) S.investments[idx] = sn.before; else S.investments.splice(idx, 1); }
            }
            A.save(); A.render();
        });
        return lines;
    }

    // ---------- consultas rápidas ----------
    function answerQuery(text) {
        var c = C(), n = norm(text), ym = A.state().currentMonth, m = A.monthLabel(ym), out = [], sum = A.summary(ym), all = c.qSummary.test(n);
        if (all || c.qBalance.test(n)) out.push(T('balance', { m: m, v: A.money(sum.balance) }));
        if (all || c.qIncome.test(n)) out.push(T('inc', { m: m, v: A.money(sum.income) }));
        if (all || c.qExpense.test(n)) out.push(T('exp', { m: m, v: A.money(sum.expense) }));
        if (all || c.qWealth.test(n)) out.push(T('wealth', { m: m, v: A.money(A.wealth(ym).grandTotal || 0) }));
        if (all || c.qDividends.test(n)) { var dv = A.dividends(ym) || 0; out.push(T('div', { m: m, v: A.money(dv) }) + ' \u00b7 ' + T('divYear', { v: A.money(dv * 12) })); }
        return out;
    }
    function isPureQuery(text) {
        var c = C(), w = norm(text).split(/[^a-z0-9]+/).filter(Boolean);
        return w.length > 0 && w.every(function (x) { return c.fill[x]; });
    }

    // ---------- análises ----------
    function curYm() { return A.state().currentMonth; }
    function signed(v) { return (v > 0 ? '+' : v < 0 ? '\u2212' : '') + A.money(Math.abs(v)); }
    function delta(cur, prev) {
        var d = cur - prev, p = prev ? ' \u00b7 ' + (d > 0 ? '+' : d < 0 ? '\u2212' : '') + Math.abs(Math.round(d / Math.abs(prev) * 100)) + '%' : '';
        return d === 0 ? '0' + (prev ? ' \u00b7 0%' : '') : signed(d) + p;
    }
    function allItems(sum) { return sum.expenses.concat(sum.pendingExpenses, sum.incomes, sum.pendingIncomes); }
    function sumAmounts(list) { var t = 0; list.forEach(function (x) { t += x.amount; }); return Number(t.toFixed(2)); }
    function stateName(counted) { return T(counted ? 'stCounted' : 'stPending'); }

    function findCategory(text) {
        var c = C(), n = norm(text), cats = A.categories(), i;
        for (i = 0; i < cats.length; i++) {
            if (cats[i] === 'Outros') continue;
            var label = norm(A.catLabel(cats[i]));
            if (label.length >= 4 && new RegExp('\\b' + label.replace(/[^a-z0-9 ]/g, '').slice(0, 6)).test(n)) return cats[i];
        }
        for (i = 0; i < cats.length; i++) { if (c.catSyn[cats[i]] && c.catSyn[cats[i]].test(n)) return cats[i]; }
        return null;
    }
    function analytics(text) {
        var c = C(), n = norm(text), ym = curYm(), m = A.monthLabel(ym), sum = A.summary(ym), prev = A.summary(A.addMonths(ym, -1));
        var hasPrev = prev.income > 0 || prev.expense > 0 || prev.pendingExpenses.length > 0;
        if (c.aBig.test(n)) {
            if (!sum.expenses.length) return [T('noExp', { m: m })];
            var big = sum.expenses[0];
            sum.expenses.forEach(function (e) { if (e.amount > big.amount) big = e; });
            return [T('big', { m: m, t: big.description, v: A.money(big.amount), c: A.catLabel(big.category) }), hasPrev ? T('cmpExp', { v: A.money(sum.expense), p: A.money(prev.expense), d: delta(sum.expense, prev.expense) }) : T('noPrev')];
        }
        if (c.aLeft.test(n)) {
            var pend = sumAmounts(sum.pendingExpenses), bal = sum.balance, lines = [T('left', { v: A.money(bal) })];
            if (pend > 0) {
                lines.push(T('leftPend', { v: A.money(pend) }));
                lines.push(bal - pend >= 0 ? T('leftCan', { v: A.money(bal - pend) }) : T('leftNeg', { v: A.money(Math.abs(bal - pend)) }));
            } else lines.push(bal > 0 ? T('leftFree', { v: A.money(bal) }) : T('leftNone'));
            return lines;
        }
        if (c.aPend.test(n)) {
            var pends = sum.pendingExpenses.concat(sum.pendingIncomes);
            if (!pends.length) return [T('pendNone', { m: m })];
            pends.sort(function (a, b) { return (a.dueDay || 99) - (b.dueDay || 99); });
            var pl = [T('pendHdr', { m: m })];
            pends.forEach(function (x) { pl.push((x.type === 'income' ? T('income') : T('expense')) + ' \u00b7 ' + x.description + ' \u00b7 ' + A.money(x.amount) + (x.dueDay ? ' \u00b7 ' + T('dayN', { n: x.dueDay }) : '')); });
            return pl;
        }
        if (c.aCompare.test(n)) {
            if (!hasPrev) return [T('noPrev')];
            return [T('cmpInc', { v: A.money(sum.income), p: A.money(prev.income), d: delta(sum.income, prev.income) }), T('cmpExp', { v: A.money(sum.expense), p: A.money(prev.expense), d: delta(sum.expense, prev.expense) }), T('cmpBal', { v: A.money(sum.balance), p: A.money(prev.balance), d: delta(sum.balance, prev.balance) })];
        }
        var cat = findCategory(text), totals = {}, counts = {};
        sum.expenses.forEach(function (e) { totals[e.category] = (totals[e.category] || 0) + e.amount; counts[e.category] = (counts[e.category] || 0) + 1; });
        if (cat && c.aSpend.test(n)) {
            var v = Number((totals[cat] || 0).toFixed(2));
            if (!v) return [T('catNone', { c: A.catLabel(cat), m: m })];
            var ol = [T('catOne', { m: m, v: A.money(v), c: A.catLabel(cat), p: sum.expense ? Math.round(v / sum.expense * 100) : 0, n: counts[cat] })], pv = 0;
            prev.expenses.forEach(function (e) { if (e.category === cat) pv += e.amount; });
            if (hasPrev && pv) ol.push(T('catPrev', { v: A.money(pv), d: delta(v, pv) }));
            return ol;
        }
        if (c.aByCat.test(n)) {
            var keys = Object.keys(totals).sort(function (a, b) { return totals[b] - totals[a]; });
            if (!keys.length) return [T('noExp', { m: m })];
            var cl = [T('catHdr', { m: m })];
            keys.slice(0, 8).forEach(function (k) { cl.push(T('catLine', { c: A.catLabel(k), v: A.money(totals[k]), p: Math.round(totals[k] / sum.expense * 100) })); });
            return cl;
        }
        return null;
    }
    function tipsFor() {
        var ym = curYm(), m = A.monthLabel(ym), sum = A.summary(ym), tips = [], i;
        if (!sum.income && !sum.expense && !sum.pendingExpenses.length) return [T('tipNone')];
        var totals = {}, topCat = null, fixed = 0;
        sum.expenses.forEach(function (e) { totals[e.category] = (totals[e.category] || 0) + e.amount; if (e.recurring) fixed += e.amount; });
        Object.keys(totals).forEach(function (k) { if (!topCat || totals[k] > totals[topCat]) topCat = k; });
        if (!sum.income) tips.push(T('tipNoInc', { m: m }));
        else {
            var rate = Math.round(sum.balance / sum.income * 100);
            if (sum.balance < 0) tips.push(T('tipNeg', { v: A.money(Math.abs(sum.balance)), c: topCat ? A.catLabel(topCat) : '-' }));
            else if (rate < 10) tips.push(T('tipLow', { p: rate }));
            else if (rate >= 20) tips.push(T('tipGood', { p: rate }));
        }
        if (topCat && sum.expense > 0) { var share = Math.round(totals[topCat] / sum.expense * 100); if (share >= 40) tips.push(T('tipTop', { c: A.catLabel(topCat), p: share })); }
        if (sum.expense > 0 && fixed / sum.expense >= 0.5) tips.push(T('tipFixed', { p: Math.round(fixed / sum.expense * 100) }));
        var avg = 0, cnt = 0;
        for (i = 0; i < 3; i++) { var s = A.summary(A.addMonths(ym, -i)); if (s.expense > 0) { avg += s.expense; cnt++; } }
        if (cnt) {
            avg = avg / cnt;
            var wealth = A.wealth(ym).grandTotal || 0, months = wealth / avg;
            if (wealth > 0 && months < 3) tips.push(T('tipReserve', { n: months.toFixed(1).replace('.', A.numFormat().dec) }));
        }
        if (sum.dividends > 0 && sum.expense > 0) tips.push(T('tipDiv', { p: Math.round(sum.dividends / sum.expense * 100) }));
        var pendN = sum.pendingExpenses.length + sum.pendingIncomes.length;
        if (pendN) tips.push(T('tipPend', { n: pendN, v: A.money(sumAmounts(sum.pendingExpenses.concat(sum.pendingIncomes))) }));
        if (!tips.length) tips.push(T('tipGood', { p: sum.income ? Math.round(sum.balance / sum.income * 100) : 0 }));
        return [T('tipHdr', { m: m })].concat(tips.slice(0, 4));
    }

    // ---------- ações pelo chat ----------
    var pendingConfirm = null;
    function markAction(text) {
        var c = C(), n = norm(text);
        if (c.gNoun.test(n) || c.lLast.test(n)) return false;
        var pending = c.mPend.test(n), counted = c.mCounted.test(n);
        if (!c.mVerb.test(n) || (!pending && !counted)) return false;
        var target = !pending, ym = curYm(), items = allItems(A.summary(ym)), ws = wordsOf(text, c.mExtra);
        if (!ws.length) { botSay(T('markNone', { m: A.monthLabel(ym) })); return true; }
        var best = [], bestScore = 0;
        items.forEach(function (it) {
            var d = norm(it.description), sc = 0;
            ws.forEach(function (w) { if (d.indexOf(w.length > 5 ? w.slice(0, 5) : w) > -1) sc++; });
            if (sc > bestScore) { bestScore = sc; best = [it]; } else if (sc === bestScore && sc > 0) best.push(it);
        });
        if (!best.length) { botSay(T('markNone', { m: A.monthLabel(ym) })); return true; }
        if (best.length > 1) { botSay(T('markMany', { l: best.slice(0, 5).map(function (b) { return b.description; }).join(', ') })); return true; }
        var it = best[0], S = A.state(), tx = null;
        for (var i = 0; i < S.transactions.length; i++) { if (S.transactions[i].id === it.id) { tx = S.transactions[i]; break; } }
        if (!tx) { botSay(T('markNone', { m: A.monthLabel(ym) })); return true; }
        if (it.counted === target) { botSay(T('markSame', { t: it.description, s: stateName(target) })); return true; }
        var had = tx.overrides && Object.prototype.hasOwnProperty.call(tx.overrides, ym), old = had ? tx.overrides[ym] : undefined;
        if (!tx.overrides) tx.overrides = {};
        tx.overrides[ym] = target;
        A.save(); A.render();
        setUndo(function () { if (had) tx.overrides[ym] = old; else delete tx.overrides[ym]; A.save(); A.render(); });
        botSay(T('markOk', { t: it.description, s: stateName(target), m: A.monthLabel(ym) }), true);
        return true;
    }
    function goalAction(text) {
        var c = C(), n = norm(text);
        if (!c.gVerb.test(n) || !c.gNoun.test(n)) return false;
        var S = A.state(), goals = S.goals || [];
        if (!goals.length) { botSay(T('goalEmpty')); return true; }
        var ws = wordsOf(text, c.gExtra), goal = null, bestScore = 0;
        goals.forEach(function (g) {
            var gn = norm(g.name), sc = 0;
            ws.forEach(function (w) { if (gn.indexOf(w.length > 5 ? w.slice(0, 5) : w) > -1) sc++; });
            if (sc > bestScore) { bestScore = sc; goal = g; }
        });
        if (!goal) {
            if (goals.length === 1 && !ws.length) goal = goals[0];
            else { botSay(T('goalNone', { l: goals.map(function (g) { return g.name; }).join(', ') })); return true; }
        }
        var nums = numbersIn(text).filter(function (x) { return x.v > 0; });
        if (!nums.length) { botSay(T('goalAmount', { g: goal.name })); return true; }
        var pick = nums.filter(function (x) { return x.marked; })[0] || nums[nums.length - 1], amount = Number(pick.v.toFixed(2));
        var d = new Date(), iso = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
        if (!Array.isArray(goal.contributions)) goal.contributions = [];
        var ct = { id: A.uid('ct'), date: iso, amount: amount };
        goal.reserved = Number((goal.reserved + amount).toFixed(2));
        goal.contributions.push(ct);
        A.save(); A.render();
        setUndo(function () {
            goal.reserved = Number(Math.max(0, goal.reserved - amount).toFixed(2));
            goal.contributions = goal.contributions.filter(function (x) { return x.id !== ct.id; });
            A.save(); A.render();
        });
        botSay(T('goalOk', { v: A.money(amount), g: goal.name, r: A.money(goal.reserved), tt: A.money(goal.target), p: goal.target ? Math.round(goal.reserved / goal.target * 100) : 0 }), true);
        return true;
    }
    function lastTxGroup() {
        var S = A.state(), first = S.transactions[0];
        if (!first) return null;
        var group = [];
        S.transactions.forEach(function (x, i) { if (x === first || (first.installmentGroupId && x.installmentGroupId === first.installmentGroupId)) group.push({ tx: x, index: i }); });
        return { first: first, group: group };
    }
    function lastAction(text) {
        var c = C(), n = norm(text);
        if (!c.lLast.test(n)) return false;
        var del = c.lDel.test(n), corr = !del && c.lCorr.test(n);
        if (!del && !corr) return false;
        var g = lastTxGroup();
        if (!g) { botSay(T('delNone')); return true; }
        var f = g.first;
        if (del) {
            pendingConfirm = { kind: 'delete', group: g.group };
            botSay(g.group.length > 1 ? T('delAskGroup', { t: f.description, n: g.group.length }) : T('delAsk', { t: f.description, v: A.money(f.amount) }));
            return true;
        }
        var nums = numbersIn(text).filter(function (x) { return x.v > 0; }), cat = findCategory(text);
        if (nums.length) {
            var newVal = Number(nums[nums.length - 1].v.toFixed(2)), olds = g.group.map(function (e) { return e.tx.amount; });
            if (g.group.length > 1) {
                var per = Number((newVal / g.group.length).toFixed(2));
                g.group.forEach(function (e) { e.tx.amount = per; });
                A.save(); A.render();
                setUndo(function () { g.group.forEach(function (e, i) { e.tx.amount = olds[i]; }); A.save(); A.render(); });
                botSay(T('corrGroup', { t: f.description, v: A.money(newVal), n: g.group.length, p: A.money(per) }), true);
            } else {
                f.amount = newVal; A.save(); A.render();
                setUndo(function () { f.amount = olds[0]; A.save(); A.render(); });
                botSay(T('corrOk', { t: f.description, v: A.money(newVal) }), true);
            }
            return true;
        }
        if (cat && f.type !== 'income') {
            var oldCat = f.category;
            g.group.forEach(function (e) { e.tx.category = cat; if (e.tx.type === 'expense') A.learn(e.tx.description, cat); });
            A.save(); A.render();
            setUndo(function () { g.group.forEach(function (e) { e.tx.category = oldCat; }); A.save(); A.render(); });
            botSay(T('corrCat', { t: f.description, c: A.catLabel(cat) }), true);
            return true;
        }
        botSay(T('corrNone'));
        return true;
    }
    function confirmAnswer(text) {
        if (!pendingConfirm) return false;
        var c = C(), n = norm(text).replace(/[^a-z ]+/g, ' ').replace(/\s+/g, ' ').trim(), pc = pendingConfirm;
        pendingConfirm = null;
        var yes = c.yes.test(n), no = c.no.test(n);
        if (!yes && !no) return false;
        if (no) { botSay(T('delNo')); return true; }
        var S = A.state(), removed = pc.group.slice().sort(function (a, b) { return a.index - b.index; }), title = removed[0].tx.description, set = {};
        removed.forEach(function (e) { set[e.tx.id] = 1; });
        S.transactions = S.transactions.filter(function (x) { return !set[x.id]; });
        A.save(); A.render();
        setUndo(function () { removed.forEach(function (e) { S.transactions.splice(e.index, 0, e.tx); }); A.save(); A.render(); });
        botSay(T('delOk', { t: title }), true);
        return true;
    }
    function assetAction(text) {
        var c = C(), n = norm(text);
        if (!(c.asVerb.test(n) && c.asNoun.test(n))) return false;
        var m = text.match(TICKER_RE);
        if (!m) { botSay(T('assetNeed')); return true; }
        var ticker = m[1].toUpperCase(), S = A.state();
        for (var i = 0; i < S.investments.length; i++) { if (S.investments[i].name === ticker) { botSay(T('assetExists', { a: ticker })); return true; } }
        var nums = numbersIn(text.replace(new RegExp(ticker, 'i'), ' ')).filter(function (x) { return x.v >= 0; });
        if (!nums.length) { botSay(T('assetDiv', { a: ticker })); return true; }
        var div = Number(nums[nums.length - 1].v.toFixed(2));
        A.buy(ticker, 0, 0, div);
        A.save(); A.render();
        setUndo(function () { S.investments = S.investments.filter(function (x) { return x.name !== ticker; }); A.save(); A.render(); });
        botSay(T('assetOk', { a: ticker, v: A.money(div) }), true);
        return true;
    }

    // ---------- conversa curta, "quem é você" e perguntas sobre o app ----------
    function isAboutMe(text) {
        var c = C(), n = norm(text).replace(/[^a-z0-9 ]+/g, ' ').replace(/\s+/g, ' ').trim();
        return c.about.test(n) || c.aboutExact.test(n);
    }
    function smallTalk(text) {
        var c = C(), n = norm(text).replace(/[^a-z0-9 ]+/g, ' ').replace(/\s+/g, ' ').trim();
        if (!n || /\d/.test(n)) return null;
        var words = n.split(' ');
        if (words.length > 8) return null;
        for (var i = 0; i < words.length; i++) { if (!c.talkOk[words[i]]) return null; }
        if (c.talkBye.test(n)) return T('bye');
        if (c.talkThanks.test(n)) return T('thanks');
        var greet = c.talkGreet.test(n), how = c.talkHow.test(n);
        if (!greet && !how) return null;
        var h = new Date().getHours(), part = T(h >= 5 && h < 12 ? 'p0' : h >= 12 && h < 18 ? 'p1' : 'p2');
        return greet ? T('hi', { p: part }) + (how ? ' ' + T('fine') : '') + ' ' + T('help') : T('fine') + ' ' + T('help');
    }
    function isQuestion(text) { var n = norm(text).trim(); return /\?\s*$/.test(n) || C().question.test(n); }

    function stems(text, withSyn) {
        var c = C(), out = {}, words = norm(text).split(/[^a-z0-9]+/);
        function add(w, flag) { if (w.length > 4) w = w.replace(/(en|es|s|n|e)$/, ''); var k = w.slice(0, 5); if (!out[k]) out[k] = flag || 1; }
        for (var i = 0; i < words.length; i++) {
            var w = words[i];
            if (w.length < 3 || /^\d+$/.test(w)) continue;
            if (withSyn && c.L.faqSyn[w]) { c.L.faqSyn[w].split(' ').forEach(function (s) { add(s, 2); }); continue; }
            if (c.faqStop[w]) continue;
            add(w);
        }
        return out;
    }
    function faqItems() {
        var items = [], n;
        for (n = 1; n <= 40; n++) {
            if (!A.has('faqQ' + n) || !A.has('faqA' + n)) continue;
            var q = A.t('faqQ' + n), ans = A.t('faqA' + n);
            if (!q || !ans) continue;
            items.push({ q: q, a: [ans] });
        }
        var iq = A.has('faqInstallQ') ? A.t('faqInstallQ') : '';
        if (iq) {
            var lines = [A.t('helpAndroid')], i;
            for (i = 1; i <= 4; i++) lines.push(i + '. ' + A.t('helpStep' + i));
            lines.push(A.t('helpIphone'));
            for (i = 1; i <= 4; i++) lines.push(i + '. ' + A.t('helpIosStep' + i));
            lines.push(A.t('helpDone'));
            items.push({ q: iq, a: lines });
        }
        return items;
    }
    var lastFaqScore = 0;
    function findFaq(text) {
        var msg = stems(text, true), items = faqItems();
        var docs = items.map(function (it) { return { q: stems(it.q), a: stems(it.a.join(' ')) }; }), df = {};
        docs.forEach(function (d) {
            var seen = {};
            Object.keys(d.q).concat(Object.keys(d.a)).forEach(function (k) { if (!seen[k]) { seen[k] = 1; df[k] = (df[k] || 0) + 1; } });
        });
        // alternativas de sinônimos que a Ajuda não usa são ignoradas (não contam como palavra desconhecida)
        var all = Object.keys(msg).filter(function (k) { return msg[k] === 1 || df[k]; }), keys = all.filter(function (k) { return df[k]; });
        if (!keys.length) return null;
        if (all.length - keys.length >= 2) return null; // duas ou mais palavras que a Ajuda não conhece: outro assunto
        if (all.length > keys.length && !isQuestion(text)) return null; // frase solta com palavras desconhecidas
        var weight = function (k) { return Math.log(1 + docs.length / df[k]); }, total = 0;
        keys.forEach(function (k) { total += 2 * weight(k); });
        var best = null, bestScore = 0;
        docs.forEach(function (d, idx) {
            var sc = 0, hits = 0, inQ = 0;
            keys.forEach(function (k) {
                if (d.q[k]) { sc += 2 * weight(k); hits++; inQ++; } else if (d.a[k]) { sc += weight(k); hits++; }
            });
            var cov = sc / total, strict = (all.length - keys.length) * 3 >= all.length;
            // com palavras desconhecidas na pergunta, todas as conhecidas precisam estar na pergunta da Ajuda
            var ok = strict ? (inQ >= 1 && inQ === keys.length) : (keys.length === 1 || inQ >= 1 || hits >= 2);
            if (ok && cov > bestScore) { bestScore = cov; best = items[idx]; }
        });
        lastFaqScore = bestScore;
        return best && bestScore >= 0.4 ? best.a : null;
    }

    // ---------- histórico da conversa (neste aparelho) e aviso de contas a vencer ----------
    var HKEY = 'zelo.assistant.history', NKEY = 'zelo.assistant.notice', hist = [];
    function loadHist() {
        try { var h = JSON.parse(localStorage.getItem(HKEY)); return h && h.lang === A.lang() && Array.isArray(h.items) ? h.items : []; } catch (e) { return []; }
    }
    function saveHist() { try { localStorage.setItem(HKEY, JSON.stringify({ lang: A.lang(), items: hist.slice(-80) })); } catch (e) { /* ignora */ } }
    function dueSoon() {
        var d = new Date(), ym = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0');
        if (curYm() !== ym) return null;
        var today = d.getDate(), out = [];
        A.summary(ym).pendingExpenses.forEach(function (x) { if (x.dueDay && x.dueDay >= today && x.dueDay - today <= 3) out.push({ x: x, k: x.dueDay - today }); });
        out.sort(function (a, b) { return a.k - b.k; });
        return out.length ? { key: A.lang() + ':' + ym + '-' + today + ':' + out.map(function (o) { return o.x.id; }).join(','), list: out } : null;
    }
    function showDueNotice() {
        var due = dueSoon();
        if (!due) return;
        try { if (localStorage.getItem(NKEY) === due.key) return; localStorage.setItem(NKEY, due.key); } catch (e) { /* ignora */ }
        var lines = [T('noticeHdr')];
        due.list.forEach(function (o) {
            var when = o.k === 0 ? T('today') : o.k === 1 ? T('tomorrow') : T('inDays', { k: o.k });
            lines.push(o.x.description + ' \u00b7 ' + when + ' (' + T('dayN', { n: o.x.dueDay }) + ') \u00b7 ' + A.money(o.x.amount));
        });
        botSay(lines);
    }

    // ---------- interface ----------
    var els = {}, listening = false, rec = null, builtLang = null;
    function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
    function renderMsg(who, lines, withUndo, greet) {
        var b = el('div', 'zla-msg zla-' + who);
        if (greet) b.setAttribute('data-greet', '1');
        (Array.isArray(lines) ? lines : [lines]).forEach(function (l) { b.appendChild(el('div', 'zla-line', l)); });
        if (withUndo) {
            var u = el('button', 'zla-undo', T('undo')); u.type = 'button';
            u.addEventListener('click', function () { u.disabled = true; botSay(undoLast() ? T('undone') : T('noUndo')); });
            b.appendChild(u);
        }
        els.log.appendChild(b); els.log.scrollTop = els.log.scrollHeight;
        return b;
    }
    function addMsg(who, lines, withUndo, greet) {
        var arr = (Array.isArray(lines) ? lines : [lines]).map(function (l) { return String(l).slice(0, 500); }).slice(0, 14);
        hist.push({ w: who, l: arr, t: Date.now(), g: greet ? 1 : 0 });
        if (hist.length > 80) hist = hist.slice(-80);
        saveHist();
        return renderMsg(who, arr, withUndo, greet);
    }
    function clearConversation() { hist = []; saveHist(); els.log.innerHTML = ''; pendingConfirm = null; botSay(T('cleared')); }

    // Resposta com tempo de "pensando": a conta é feita na hora, só a exibição espera (em fila, na ordem)
    var botQ = Promise.resolve();
    function botSay(lines, withUndo) {
        var n = (Array.isArray(lines) ? lines.join(' ') : String(lines)).length, ms = 700 + Math.min(900, n * 5) + Math.round(Math.random() * 250);
        botQ = botQ.then(function () {
            return new Promise(function (done) {
                var ind = el('div', 'zla-msg zla-bot zla-typing');
                ind.setAttribute('role', 'status'); ind.setAttribute('aria-label', T('typing'));
                for (var i = 0; i < 3; i++) ind.appendChild(el('span', 'zla-dot'));
                els.log.appendChild(ind); els.log.scrollTop = els.log.scrollHeight;
                setTimeout(function () { if (ind.parentNode) ind.parentNode.removeChild(ind); addMsg('bot', lines, withUndo); done(); }, ms);
            });
        });
    }

    function handle(text) {
        text = String(text || '').trim();
        if (!text) return;
        addMsg('user', text);
        try {
            var c = C();
            if (confirmAnswer(text)) return;
            if (cardAnswer(text)) return;
            var nn = norm(text).replace(/[^a-z0-9 ]+/g, ' ').replace(/\s+/g, ' ').trim();
            if (isAboutMe(text)) { botSay(T('about')); return; }
            var talk = smallTalk(text);
            if (talk) { botSay(talk); return; }
            if (c.clear.test(nn)) { clearConversation(); return; }
            if (c.undo.test(nn)) { botSay(undoLast() ? T('undone') : T('noUndo')); return; }
            var help = isQuestion(text) && !/\d{2,}[.,]\d/.test(text) && c.howTo.test(nn) ? newHelp(text) : null;
            if (help) { botSay(help); return; }
            var howTo = isQuestion(text) && c.howTo.test(nn);
            if (!howTo && (lastAction(text) || markAction(text) || goalAction(text) || assetAction(text))) return;
            if (c.tips.test(nn)) { botSay(tipsFor()); return; }
            var question = isQuestion(text);
            if (!question && /\d/.test(text)) {
                var r = parseMessage(text);
                if (r.items.length) {
                    record(r);
                } else botSay(r.errors.length ? r.errors : T('nothing'));
                return;
            }
            if (!c.skipFaq.test(nn) && !c.howToAnalytics.test(nn)) { var an = analytics(text); if (an) { botSay(an); return; } }
            var ql = answerQuery(text);
            if (ql.length && isPureQuery(text)) { botSay(ql); return; }
            var faq = findFaq(text);
            if (faq) { botSay(faq); return; }
            botSay(T('nothing'));
        } catch (e) { botSay(T('nothing')); if (window.console) console.error(e); }
    }
    function submit() { var v = els.input.value; els.input.value = ''; handle(v); }

    function setListening(on) {
        listening = on; els.status.hidden = !on; els.mic.setAttribute('aria-pressed', on ? 'true' : 'false');
        if (on) els.status.textContent = T('listening');
    }
    function startVoice() {
        var SR = window.SpeechRecognition || window.webkitSpeechRecognition;
        if (!SR) { botSay(T('noMic')); return; }
        if (listening && rec) { try { rec.stop(); } catch (e) { /* ignora */ } return; }
        try {
            rec = new SR(); rec.lang = A.speech(); rec.interimResults = false; rec.continuous = false; rec.maxAlternatives = 1;
            rec.onstart = function () { setListening(true); };
            rec.onresult = function (ev) { var tr = ev.results && ev.results[0] && ev.results[0][0] ? ev.results[0][0].transcript : ''; if (tr) handle(tr); };
            rec.onerror = function (ev) {
                var code = ev && ev.error;
                if (code === 'not-allowed' || code === 'service-not-allowed') botSay(T('micDenied'));
                else if (code === 'no-speech') botSay(T('noSpeech'));
                else if (code === 'network') botSay(T('micNet'));
                else if (code !== 'aborted') botSay(T('noMic'));
            };
            rec.onend = function () { setListening(false); };
            rec.start();
        } catch (e) { setListening(false); botSay(T('noMic')); }
    }
    function applyLabels() {
        els.fab.setAttribute('aria-label', T('open')); els.title.textContent = T('name'); els.subt.textContent = T('sub');
        els.close.setAttribute('aria-label', T('close')); els.input.placeholder = T('ph'); els.send.setAttribute('aria-label', T('send'));
        els.mic.setAttribute('aria-label', T('mic')); els.panel.setAttribute('aria-label', T('name'));
    }
    // Se a conversa terminou na saudação (a pessoa não escreveu nada depois dela), a saudação é apagada
    function removeIdleGreeting() {
        if (!els.log || !hist.length || els.log.querySelector('.zla-typing')) return;
        var idx = -1, i;
        for (i = hist.length - 1; i >= 0; i--) { if (hist[i].g) { idx = i; break; } }
        if (idx < 0) return;
        for (i = idx + 1; i < hist.length; i++) { if (hist[i].w === 'user') return; }
        var nodes = els.log.querySelectorAll('.zla-msg:not(.zla-typing)');
        if (nodes[idx] && nodes[idx].getAttribute('data-greet')) nodes[idx].parentNode.removeChild(nodes[idx]);
        hist.splice(idx, 1);
        saveHist();
    }

    function toggle(open) {
        els.panel.hidden = !open; els.fab.setAttribute('aria-expanded', open ? 'true' : 'false');
        els.fab.classList.toggle('is-away', open); // com o chat aberto o botão some, e a janela ganha o espaço dele
        if (open) {
            var lastT = hist.length ? hist[hist.length - 1].t : 0;
            if (!els.log.childNodes.length || Date.now() - lastT > 6 * 3600 * 1000) addMsg('bot', greeting(), false, true);
            else if (els.log.childNodes.length === 1 && els.log.firstChild.getAttribute('data-greet')) { els.log.firstChild.firstChild.textContent = greeting(); hist[0].l = [greeting()]; saveHist(); }
            setTimeout(function () { els.input.focus(); }, 0);
            setTimeout(showDueNotice, 500);
        } else {
            if (listening && rec) { try { rec.stop(); } catch (e) { /* ignora */ } }
            removeIdleGreeting();
        }
    }
    function fitKeyboard() {
        var vv = window.visualViewport; if (!vv || !els.panel || els.panel.hidden) return;
        var kb = Math.max(0, window.innerHeight - vv.height - vv.offsetTop);
        if (kb > 80) { els.panel.style.bottom = (kb + 8) + 'px'; els.panel.style.top = (vv.offsetTop + 8) + 'px'; }
        else { els.panel.style.bottom = ''; els.panel.style.top = ''; }
    }
    function build() {
        els.fab = el('button', 'zla-fab'); els.fab.type = 'button'; els.fab.innerHTML = avatarHtml(); els.fab.setAttribute('aria-controls', 'zlaPanel'); els.fab.setAttribute('aria-expanded', 'false');
        els.panel = el('section', 'zla-panel'); els.panel.id = 'zlaPanel'; els.panel.hidden = true; els.panel.setAttribute('role', 'dialog');
        var head = el('div', 'zla-head'), av = el('span', 'zla-av'); av.innerHTML = avatarHtml();
        var tx = el('div', 'zla-headtx'); els.title = el('strong', 'zla-title'); els.subt = el('span', 'zla-sub'); tx.appendChild(els.title); tx.appendChild(els.subt);
        els.close = el('button', 'zla-x', '\u00d7'); els.close.type = 'button';
        head.appendChild(av); head.appendChild(tx); head.appendChild(els.close);
        els.log = el('div', 'zla-log'); els.log.setAttribute('role', 'log'); els.log.setAttribute('aria-live', 'polite');
        els.status = el('div', 'zla-status'); els.status.hidden = true;
        var row = el('form', 'zla-row'); els.input = el('input', 'zla-input'); els.input.type = 'text'; els.input.autocomplete = 'off'; els.input.enterKeyHint = 'send';
        els.mic = el('button', 'zla-ib zla-mic'); els.mic.type = 'button'; els.mic.innerHTML = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="3" width="6" height="12" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg>';
        els.send = el('button', 'zla-ib zla-send'); els.send.type = 'submit'; els.send.innerHTML = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
        row.appendChild(els.input); row.appendChild(els.mic); row.appendChild(els.send);
        els.panel.appendChild(head); els.panel.appendChild(els.log); els.panel.appendChild(els.status); els.panel.appendChild(row);
        document.body.appendChild(els.panel); var headerSlot = document.getElementById('headerMenuContainer');
        if (headerSlot) headerSlot.insertBefore(els.fab, headerSlot.firstChild); else document.body.appendChild(els.fab);
        els.fab.addEventListener('click', function () { toggle(els.panel.hidden); });
        els.close.addEventListener('click', function () { toggle(false); els.fab.focus(); });
        row.addEventListener('submit', function (e) { e.preventDefault(); submit(); });
        els.mic.addEventListener('click', startVoice);
        document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !els.panel.hidden) toggle(false); });
        if (window.visualViewport) { window.visualViewport.addEventListener('resize', fitKeyboard); window.visualViewport.addEventListener('scroll', fitKeyboard); }
    }
    // Troca de idioma: a conversa antiga não é traduzida, então recomeça no idioma novo
    function sync() {
        var ok = !!C();
        if (!els.fab) { if (!ok) return; build(); }
        els.fab.hidden = !ok;
        if (!ok) { els.panel.hidden = true; return; }
        if (builtLang !== A.lang()) {
            builtLang = A.lang(); pendingConfirm = null; undoFn = null; els.log.innerHTML = '';
            hist = loadHist();
            hist.forEach(function (e) { renderMsg(e.w, e.l, false, e.g); });
            if (!els.panel.hidden && !hist.length) addMsg('bot', greeting(), false, true);
        }
        applyLabels();
    }

    // Conferência: lista o que falta em cada idioma (use ZeloApp.i18nCheck() no console)
    function check() {
        var ref = PACKS['pt-BR'], out = {};
        A.languages().forEach(function (l) {
            var p = PACKS[l], miss = [];
            if (!p) { out[l] = ['pacote de idioma do assistente ausente']; return; }
            Object.keys(ref.ui).forEach(function (k) { if (!(k in p.ui)) miss.push('ui.' + k); });
            Object.keys(ref.lex).forEach(function (k) { if (!(k in p.lex)) miss.push('lex.' + k); });
            Object.keys(ref.lex.catSyn).forEach(function (k) { if (!p.lex.catSyn || !(k in p.lex.catSyn)) miss.push('lex.catSyn.' + k); });
            try { delete cache[l]; if (!compile(l)) miss.push('pacote inválido'); } catch (e) { miss.push('regex inválida: ' + e.message); }
            if (miss.length) out[l] = miss;
        });
        return out;
    }

    function init() {
        A = window.ZeloApp;
        if (!A || !A.state) return;
        window.ZeloAssistant = { faqDebug: function (t) { var msg = stems(t, true), items = faqItems(), df = {}; items.forEach(function (it) { var seen = {}; Object.keys(stems(it.q)).concat(Object.keys(stems(it.a.join(' ')))).forEach(function (k) { if (!seen[k]) { seen[k] = 1; df[k] = (df[k] || 0) + 1; } }); }); var all = Object.keys(msg).filter(function (k) { return msg[k] === 1 || df[k]; }); return { palavras: all, conhecidas: all.filter(function (k) { return df[k]; }), desconhecidas: all.filter(function (k) { return !df[k]; }), resposta: findFaq(t) ? 'sim' : 'nao', pontos: lastFaqScore }; }, parse: function (t) { return parseMessage(t); }, title: cleanTitle, greeting: greeting, check: check };
        sync();
        document.addEventListener('zelo:rendered', sync);
        window.addEventListener('pagehide', removeIdleGreeting);
        document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'hidden') removeIdleGreeting(); });
    }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(init, 0); });
    else setTimeout(init, 0);
})();


;
if("serviceWorker" in navigator&&/^https?:$/.test(location.protocol)){window.addEventListener("load",function(){navigator.serviceWorker.register("sw.js").catch(function(){})})}