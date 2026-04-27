; Inno Setup 6 – vytvoří instalátor Setup.exe z výstupu `npm run build:release`
; Stáhni: https://jrsoftware.org/isdl.php
; Otevři tento soubor v Inno Setup a Build > Compile.

#define MyAppName "Beton rozvoz"
#define MyAppVersion "0.1.0"
#define MyAppPublisher "Lokální provoz"
#define MyAppExeName "Spustit.bat"

[Setup]
AppId={{A7B2E4F1-4C0D-4E5A-9B1C-9D2E3F4A5B6C}}
AppName={#MyAppName}
AppVersion={#MyAppVersion}
AppPublisher={#MyAppPublisher}
DefaultDirName={autopf}\{#MyAppName}
DisableProgramGroupPage=yes
OutputDir=..\release\installer
OutputBaseFilename=BetonRozvoz-Setup
Compression=lzma2
SolidCompression=yes
WizardStyle=modern
ArchitecturesInstallIn64BitMode=x64

[Languages]
Name: "english"; MessagesFile: "compiler:Default.isl"

[Tasks]
Name: "desktopicon"; Description: "Zástupce na ploše"; GroupDescription: "Doplňky:"; Flags: unchecked

[Files]
Source: "..\release\BetonRozvoz\*"; DestDir: "{app}"; Flags: ignoreversion recursesubdirs createallsubdirs

[Icons]
Name: "{autoprograms}\{#MyAppName}"; Filename: "{app}\{#MyAppExeName}"; WorkingDir: "{app}"
Name: "{autodesktop}\{#MyAppName}"; Filename: "{app}\{#MyAppExeName}"; WorkingDir: "{app}"; Tasks: desktopicon

[Run]
Filename: "{app}\{#MyAppExeName}"; Description: "Spustit aplikaci"; Flags: nowait postinstall skipifsilent shellexec
