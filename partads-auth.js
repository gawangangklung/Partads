(() => {
    const nativeRuntime = location.protocol === 'file:' || location.protocol === 'hizarqi:' ||
        location.protocol === 'capacitor:' || location.protocol === 'ionic:' ||
        Boolean(window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform());
    if (nativeRuntime) return;

    const isEditor = location.pathname.endsWith('/notasiangka.html');
    document.documentElement.classList.add('partads-web');

    const config = {
        apiKey: 'AIzaSyCOWsn7Lpc90Vc-MTzmwHOsKajc9_fcBxc',
        authDomain: 'partads.firebaseapp.com',
        projectId: 'partads',
        storageBucket: 'partads.firebasestorage.app',
        messagingSenderId: '173229665826',
        appId: '1:173229665826:web:2a26c67ee4c6678e1aa47b'
    };

    function loadScript(src) {
        return new Promise((resolve, reject) => {
            const script = document.createElement('script');
            script.src = src;
            script.onload = resolve;
            script.onerror = () => reject(new Error('Firebase tidak dapat dimuat. Periksa koneksi internet.'));
            document.head.appendChild(script);
        });
    }

    function whenReady() {
        if (document.readyState !== 'loading') return Promise.resolve();
        return new Promise(resolve => document.addEventListener('DOMContentLoaded', resolve, { once: true }));
    }

    function showStatus(message, isError = false) {
        const status = document.getElementById('authStatus');
        status.textContent = message;
        status.classList.toggle('error', isError);
    }

    function showWorkspace(allowed) {
        document.documentElement.classList.toggle('partads-authorized', allowed);
    }

    function errorMessage(error) {
        console.error('Autentikasi Partads gagal:', error);
        const messages = {
            'auth/invalid-email': 'Alamat email tidak valid.',
            'auth/invalid-credential': 'Email atau kata sandi salah.',
            'auth/wrong-password': 'Email atau kata sandi salah.',
            'auth/user-not-found': 'Email atau kata sandi salah.',
            'auth/email-already-in-use': 'Email sudah terdaftar. Silakan masuk.',
            'auth/weak-password': 'Kata sandi terlalu lemah. Gunakan minimal 6 karakter.',
            'auth/network-request-failed': 'Koneksi gagal. Periksa internet Anda.',
            'auth/operation-not-allowed': 'Login email belum diaktifkan di Firebase.',
            'auth/too-many-requests': 'Terlalu banyak percobaan. Coba lagi nanti.'
        };
        return messages[error.code] || `Login gagal. Periksa koneksi dan pengaturan Firebase. ${error.message || ''}`;
    }

    async function start() {
        await whenReady();
        if (!isEditor) {
            document.getElementById('authPanel').hidden = false;
        }

        try {
            const base = 'https://www.gstatic.com/firebasejs/10.12.0/';
            await loadScript(`${base}firebase-app-compat.js`);
            await loadScript(`${base}firebase-auth-compat.js`);
            firebase.initializeApp(config);
            const auth = firebase.auth();

            if (!isEditor) {
                const form = document.getElementById('authForm');
                const email = document.getElementById('authEmail');
                const password = document.getElementById('authPassword');
                const login = document.getElementById('authLogin');
                const register = document.getElementById('authRegister');
                const logout = document.getElementById('authLogout');
                async function authenticate(createAccount) {
                    if (!form.reportValidity()) return;
                    login.disabled = true;
                    register.disabled = true;
                    showStatus(createAccount ? 'Mendaftarkan akun...' : 'Sedang masuk...');
                    try {
                        if (createAccount) {
                            await auth.createUserWithEmailAndPassword(email.value.trim(), password.value);
                        } else {
                            await auth.signInWithEmailAndPassword(email.value.trim(), password.value);
                        }
                    } catch (error) {
                        showStatus(errorMessage(error), true);
                    } finally {
                        login.disabled = false;
                        register.disabled = false;
                    }
                }
                form.addEventListener('submit', event => {
                    event.preventDefault();
                    authenticate(false);
                });
                register.addEventListener('click', () => authenticate(true));
                logout.addEventListener('click', async () => {
                    logout.disabled = true;
                    try {
                        await auth.signOut();
                    } catch (error) {
                        showStatus(errorMessage(error), true);
                    } finally {
                        logout.disabled = false;
                    }
                });
            }

            auth.onAuthStateChanged(user => {
                showWorkspace(false);
                if (!user) {
                    if (isEditor) {
                        location.replace('./index.html?auth=required');
                    } else {
                        document.getElementById('authForm').hidden = false;
                        document.getElementById('authPassword').value = '';
                        document.getElementById('authLogout').hidden = true;
                        showStatus('Masuk atau daftar menggunakan email dan kata sandi.');
                    }
                    return;
                }

                showWorkspace(true);
                if (!isEditor) {
                    document.getElementById('authForm').hidden = true;
                    document.getElementById('authPassword').value = '';
                    document.getElementById('authLogout').hidden = false;
                    showStatus(`Masuk sebagai ${user.email || user.uid}.`);
                }
            }, error => {
                if (isEditor) {
                    location.replace('./index.html?auth=error');
                } else {
                    showStatus(errorMessage(error), true);
                }
            });
        } catch (error) {
            if (isEditor) {
                location.replace('./index.html?auth=error');
            } else {
                showStatus(errorMessage(error), true);
            }
        }
    }

    start();
})();
