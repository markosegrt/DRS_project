# DRS_project
POKRETANJE PROJEKTA – DRS_project
================================



----------------------------------------------------

----------------------------------------------------
Potrebno je instalirati:

1) Python 3.9.x (preporučena verzija: 3.9.13)
2) Node.js (LTS verzija) + npm
3) VS Code (preporučeno)
4) pipenv (za backend)

Ako koristite pyenv-win, Python verzija se bira preko pyenv-a.

----------------------------------------------------
1) BACKEND (Flask + Pipenv)
----------------------------------------------------

Backend se nalazi u folderu:
DRS_project\server

### 1.1 Ulazak u server folder
U terminalu (PowerShell):

cd DRS_project\server

Proveriti da postoje fajlovi:
- Pipfile
- Pipfile.lock
- app.py

----------------------------------------------------
1.2 Provera / instalacija pipenv-a
----------------------------------------------------

Provera:
python -m pipenv --version

Ako pipenv nije instaliran:
python -m pip install --user pipenv

----------------------------------------------------
1.3 (Ako koristite pyenv) izbor Python verzije
----------------------------------------------------

pyenv shell 3.9.13
python --version

Mora da piše:
Python 3.9.13

----------------------------------------------------
1.4 Instalacija backend biblioteka
----------------------------------------------------

OBAVEZNO koristiti ovaj oblik komande:

python -m pipenv install

(NE koristiti: pipenv install)

----------------------------------------------------
1.5 Pokretanje backenda
----------------------------------------------------

python -m pipenv run python app.py

Ako je sve u redu, pojaviće se poruka:
Running on http://127.0.0.1:5000

Gašenje servera:
CTRL + C

2) FRONTEND (Vite / React)
----------------------------------------------------

Frontend se nalazi u folderu:
DRS_project\frontend

### 2.1 Ulazak u frontend folder

cd DRS_project\frontend

### 2.2 Instalacija frontend paketa

npm install

### 2.3 Pokretanje frontenda

npm run dev

Frontend se obično pokreće na adresi:
http://localhost:5173

----------------------------------------------------
3) NAJČEŠĆI PROBLEMI I REŠENJA
----------------------------------------------------

PROBLEM: 'pipenv is not recognized'
REŠENJE:
Uvek koristiti:
python -m pipenv install
python -m pipenv run python app.py

----------------------------------------------------

PROBLEM: No module named pipenv
REŠENJE:
python -m pip install --user pipenv

