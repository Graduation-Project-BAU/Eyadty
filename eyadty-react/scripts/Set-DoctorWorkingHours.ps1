[CmdletBinding(SupportsShouldProcess)]
param(
    [Parameter(Mandatory)][ValidateNotNullOrEmpty()][string]$ConnectionString,
    [Parameter(Mandatory)][ValidateRange(1, 2147483647)][int]$DoctorId,
    [ValidateNotNullOrEmpty()][ValidateRange(0, 6)][int[]]$WorkingDays = @(0, 1, 2, 3, 4),
    [ValidatePattern('^(?:[01]\d|2[0-3]):[0-5]\d$')][string]$StartTime = '09:00',
    [ValidatePattern('^(?:[01]\d|2[0-3]):[0-5]\d$')][string]$EndTime = '17:00',
    [switch]$EnableBooking
)

$ErrorActionPreference = 'Stop'
if ([TimeSpan]::Parse($StartTime) -ge [TimeSpan]::Parse($EndTime)) { throw 'Working hours must end after they start.' }
if (-not $PSCmdlet.ShouldProcess("Doctor $DoctorId", 'Set clinic working hours and optional booking activation')) { return }
$connection = [System.Data.SqlClient.SqlConnection]::new($ConnectionString)
try {
    $connection.Open()
    $command = $connection.CreateCommand()
    $command.CommandText = @'
SET XACT_ABORT ON;
BEGIN TRY
  BEGIN TRANSACTION;
  DECLARE @LockResult int, @Resource nvarchar(255) = CONCAT('Eyadty:Appointments:Doctor:', @DoctorId);
  EXEC @LockResult = sys.sp_getapplock @Resource = @Resource, @LockMode = 'Exclusive', @LockOwner = 'Transaction', @LockTimeout = 5000;
  IF @LockResult < 0 THROW 51000, 'The doctor schedule is busy. Try again.', 1;
  DECLARE @DepartmentId int, @Duration int;
  SELECT @DepartmentId = d.DepartmentId, @Duration = d.AppointmentDurationMinutes
  FROM Doctors d JOIN AspNetUsers u ON u.Id = d.UserId
  WHERE d.Id = @DoctorId AND u.IsActive = 1 AND u.EmailConfirmed = 1
    AND EXISTS (SELECT 1 FROM AspNetUserRoles ur JOIN AspNetRoles r ON r.Id = ur.RoleId WHERE ur.UserId = u.Id AND r.NormalizedName = 'DOCTOR');
  IF @DepartmentId IS NULL THROW 51001, 'An active confirmed doctor profile is required.', 1;
  IF DATEDIFF(MINUTE, CAST(@StartTime AS time), CAST(@EndTime AS time)) < @Duration
    THROW 51002, 'The working period is shorter than one appointment.', 1;
  DECLARE @ReplaceHours bit = 0;
  IF EXISTS (
    SELECT DayOfWeek, StartTime, EndTime FROM DoctorWorkingHours WHERE DoctorId = @DoctorId
    EXCEPT SELECT CONVERT(int, value), CAST(@StartTime AS time), CAST(@EndTime AS time) FROM OPENJSON(@Days))
    OR EXISTS (
    SELECT CONVERT(int, value), CAST(@StartTime AS time), CAST(@EndTime AS time) FROM OPENJSON(@Days)
    EXCEPT SELECT DayOfWeek, StartTime, EndTime FROM DoctorWorkingHours WHERE DoctorId = @DoctorId)
    SET @ReplaceHours = 1;
  IF @ReplaceHours = 1
  BEGIN
    IF EXISTS (SELECT 1 FROM Appointments WHERE DoctorId = @DoctorId AND CancelledAt IS NULL AND StartsAt > SYSUTCDATETIME())
      THROW 51003, 'Cannot replace the schedule while future appointments exist.', 1;
    DELETE FROM DoctorWorkingHours WHERE DoctorId = @DoctorId;
    INSERT INTO DoctorWorkingHours (DoctorId, DayOfWeek, StartTime, EndTime)
      SELECT @DoctorId, CONVERT(int, value), CAST(@StartTime AS time), CAST(@EndTime AS time) FROM OPENJSON(@Days);
  END;
  IF @EnableBooking = 1
  BEGIN
    UPDATE Departments SET IsBookingEnabled = 1 WHERE Id = @DepartmentId;
    UPDATE Doctors SET IsBookingEnabled = 1 WHERE Id = @DoctorId;
  END;
  COMMIT TRANSACTION;
  SELECT d.Id AS DoctorId, d.IsBookingEnabled, dep.IsBookingEnabled AS DepartmentBookingEnabled,
    (SELECT COUNT(*) FROM DoctorWorkingHours h WHERE h.DoctorId = d.Id) AS WorkingPeriods
  FROM Doctors d JOIN Departments dep ON dep.Id = d.DepartmentId WHERE d.Id = @DoctorId;
END TRY
BEGIN CATCH
  IF @@TRANCOUNT > 0 ROLLBACK TRANSACTION;
  THROW;
END CATCH;
'@
    [void]$command.Parameters.AddWithValue('@DoctorId', $DoctorId)
    [void]$command.Parameters.AddWithValue('@Days', (ConvertTo-Json -InputObject @($WorkingDays | Sort-Object -Unique) -Compress))
    [void]$command.Parameters.AddWithValue('@StartTime', $StartTime)
    [void]$command.Parameters.AddWithValue('@EndTime', $EndTime)
    [void]$command.Parameters.AddWithValue('@EnableBooking', [bool]$EnableBooking)
    $reader = $command.ExecuteReader()
    $result = [System.Data.DataTable]::new()
    $result.Load($reader)
    $result | ForEach-Object {
        [pscustomobject]@{ DoctorId = $_.DoctorId; BookingEnabled = $_.IsBookingEnabled; DepartmentBookingEnabled = $_.DepartmentBookingEnabled; WorkingPeriods = $_.WorkingPeriods }
    }
} finally {
    $connection.Dispose()
}
