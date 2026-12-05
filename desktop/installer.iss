#define AppName "Miguru"
#define AppVersion "1.0.0-beta.3"
[Setup]
AppId={{870BE43A-BB29-4F77-A09A-1CD696949A26}
AppName={#AppName}
AppVersion={#AppVersion}
DefaultDirName={localappdata}\Programs\Miguru
DefaultGroupName=Miguru
DisableProgramGroupPage=yes
PrivilegesRequired=lowest
ArchitecturesAllowed=x64compatible
ArchitecturesInstallIn64BitMode=x64compatible
OutputDir=..\dist
OutputBaseFilename=Miguru-1.0.0-beta.3-Setup-x64
Compression=lzma2
SolidCompression=yes
WizardStyle=modern
UninstallDisplayIcon={app}\Miguru.exe
CloseApplications=yes
RestartApplications=no
[Tasks]
Name: "desktopicon"; Description: "Create a desktop shortcut"; Flags: unchecked
[Files]
Source: "..\dist\Miguru-win-x64\*"; DestDir: "{app}"; Flags: ignoreversion recursesubdirs createallsubdirs
[Icons]
Name: "{group}\Miguru"; Filename: "{app}\Miguru.exe"
Name: "{autodesktop}\Miguru"; Filename: "{app}\Miguru.exe"; Tasks: desktopicon
[Run]
Filename: "{app}\Miguru.exe"; Description: "Launch Miguru"; Flags: nowait postinstall skipifsilent
