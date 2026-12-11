[CmdletBinding(SupportsShouldProcess)]
param(
    [Parameter(Mandatory)][ValidateNotNullOrEmpty()][string]$ConnectionString,
    [Parameter(Mandatory)][ValidatePattern('^[^@\s]+@[^@\s]+\.[^@\s]+$')][string]$DoctorEmail,
    [ValidateLength(1, 100)][string]$DepartmentName = 'General Medicine',
    [ValidateLength(1, 200)][string]$DepartmentDescription = 'General medical consultations and follow-up care.',
    [ValidateLength(1, 100)][string]$Specialty = 'General Practitioner',
    [ValidateRange(1, 480)][int]$AppointmentDurationMinutes = 30,
    [ValidateLength(0, 1000)][string]$Bio = 'General medical consultations and follow-up care.'
)

$ErrorActionPreference = 'Stop'
foreach ($requiredText in @($DepartmentName, $DepartmentDescription, $Specialty)) {
    if ([string]::IsNullOrWhiteSpace($requiredText)) { throw 'Department name, description, and specialty cannot be blank.' }
}
if (-not $PSCmdlet.ShouldProcess($DoctorEmail, 'Initialize a profile for an existing confirmed Doctor account')) { return }
$connection = [System.Data.SqlClient.SqlConnection]::new($ConnectionString)
try {
    $connection.Open()
    $command = $connection.CreateCommand()
    $command.CommandText = @'
SET XACT_ABORT ON;
BEGIN TRY
  BEGIN TRANSACTION;
  IF (SELECT COUNT(*) FROM AspNetUsers WHERE NormalizedEmail = @Email) <> 1
    THROW 51000, 'Exactly one matching account is required.', 1;
  DECLARE @UserId nvarchar(450);
  SELECT @UserId = Id FROM AspNetUsers WITH (UPDLOCK, HOLDLOCK)
  WHERE NormalizedEmail = @Email AND IsActive = 1 AND EmailConfirmed = 1;
  IF @UserId IS NULL OR NOT EXISTS (
    SELECT 1 FROM AspNetUserRoles ur JOIN AspNetRoles r ON r.Id = ur.RoleId
    WHERE ur.UserId = @UserId AND r.NormalizedName = 'DOCTOR')
    THROW 51001, 'An active, email-confirmed Doctor account is required.', 1;

  DECLARE @DoctorId int, @DepartmentId int, @CreatedProfile bit = 0;
  SELECT @DoctorId = Id, @DepartmentId = DepartmentId FROM Doctors WITH (UPDLOCK, HOLDLOCK) WHERE UserId = @UserId;
  IF @DoctorId IS NULL
  BEGIN
    SELECT @DepartmentId = Id FROM Departments WITH (UPDLOCK, HOLDLOCK) WHERE Name = @DepartmentName;
    IF @DepartmentId IS NULL
    BEGIN
      INSERT INTO Departments (Name, Description, IsBookingEnabled) VALUES (@DepartmentName, @DepartmentDescription, 0);
      SET @DepartmentId = CONVERT(int, SCOPE_IDENTITY());
    END;
    INSERT INTO Doctors (UserId, Specialty, AppointmentDurationMinutes, DepartmentId, IsBookingEnabled, Bio)
    VALUES (@UserId, @Specialty, @Duration, @DepartmentId, 0, @Bio);
    SET @DoctorId = CONVERT(int, SCOPE_IDENTITY());
    SET @CreatedProfile = 1;
  END;
  COMMIT TRANSACTION;
  SELECT @DoctorId AS DoctorId, @DepartmentId AS DepartmentId, @CreatedProfile AS CreatedProfile;
END TRY
BEGIN CATCH
  IF @@TRANCOUNT > 0 ROLLBACK TRANSACTION;
  THROW;
END CATCH;
'@
    [void]$command.Parameters.AddWithValue('@Email', $DoctorEmail.Trim().ToUpperInvariant())
    [void]$command.Parameters.AddWithValue('@DepartmentName', $DepartmentName.Trim())
    [void]$command.Parameters.AddWithValue('@DepartmentDescription', $DepartmentDescription.Trim())
    [void]$command.Parameters.AddWithValue('@Specialty', $Specialty.Trim())
    [void]$command.Parameters.AddWithValue('@Duration', $AppointmentDurationMinutes)
    [void]$command.Parameters.AddWithValue('@Bio', $Bio.Trim())
    $reader = $command.ExecuteReader()
    $result = [System.Data.DataTable]::new()
    $result.Load($reader)
    $result | ForEach-Object {
        [pscustomobject]@{ DoctorId = $_.DoctorId; DepartmentId = $_.DepartmentId; CreatedProfile = $_.CreatedProfile }
    }
} finally {
    $connection.Dispose()
}
